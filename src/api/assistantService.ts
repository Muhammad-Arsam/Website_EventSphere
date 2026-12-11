import axios from 'axios';

import API, { refreshAccessToken } from './api.config';
import { ChatStreamInterruptedError, ChatTimeoutError } from './publicService';
import { AssistantAction, AssistantChatRequest, AssistantStreamResult } from '@/types/assistant.types';
import { buildFormData, getActionBlockReason, getBodyKind } from '@/utils/assistantActions';
import { readResponseError, readSseStream } from '@/utils/sseStream';
import { getToken } from '@/utils/token';

// POST /api/organizer/assistant/chat/stream (needs the organizer's login token)
// The answer is a stream of named events (text/event-stream):
//   event:status   data:{"text":"Thinking..."}            short progress text (before the reply)
//   event:token    data:{"text":"piece of the reply"}      many times, the pieces joined = the reply (Markdown)
//   event:actions  data:{"actions":[{...}]}                changes proposed by the AI (the organizer must confirm)
//   event:done     data:{}                                 last event
const STREAM_PATH = '/api/organizer/assistant/chat/stream';

// If the backend sends nothing for this long, we stop waiting.
const IDLE_TIMEOUT_MS = 180000; // 3 minutes

const isAction = (value: unknown): value is AssistantAction => {
  if (!value || typeof value !== 'object') return false;
  const a = value as Record<string, unknown>;
  return (
    typeof a.id === 'string' &&
    typeof a.tool === 'string' &&
    typeof a.title === 'string' &&
    typeof a.summary === 'string' &&
    typeof a.method === 'string' &&
    typeof a.path === 'string'
  );
};

const parseJson = (raw: string): Record<string, unknown> | null => {
  try {
    const value = JSON.parse(raw);
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

export const assistantService = {
  // Sends a message and reads the streamed answer.
  // onStatus: progress text ("Thinking...")   onToken: every piece of the reply
  // Resolves with the full text and the proposed changes after the "done" event.
  streamMessage: async (
    payload: AssistantChatRequest,
    options: { signal?: AbortSignal; onStatus?: (text: string) => void; onToken?: (piece: string) => void } = {},
  ): Promise<AssistantStreamResult> => {
    const { signal, onStatus, onToken } = options;
    const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/+$/, '');
    const url = `${baseUrl}${STREAM_PATH}`;

    // Our own controller: it stops the request when the caller cancels OR when the idle timeout is reached.
    const controller = new AbortController();
    let timedOut = false;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const armIdleTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, IDLE_TIMEOUT_MS);
    };
    const onCallerAbort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    else signal?.addEventListener('abort', onCallerAbort, { once: true });

    let receivedData = false;
    const toChatError = (error: unknown): Error => {
      if (timedOut) return new ChatTimeoutError();
      if (signal?.aborted) return new Error('Request cancelled.');
      if (error instanceof Error && (error.name === 'ChatStreamInterruptedError' || error.name === 'ChatTimeoutError')) return error;
      return receivedData ? new ChatStreamInterruptedError() : new Error('Network error. Please check your connection.');
    };

    const openStream = (token: string | null) =>
      fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

    let text = '';
    const actions: AssistantAction[] = [];
    let finished = false;

    try {
      armIdleTimer();

      let response: Response;
      try {
        response = await openStream(getToken());
        if (response.status === 401) {
          // the access token expired: refresh it once and try again
          const freshToken = await refreshAccessToken();
          if (!freshToken) throw new Error('Your session has expired. Please sign in again.');
          response = await openStream(freshToken);
        }
      } catch (error) {
        if (error instanceof Error && error.message === 'Your session has expired. Please sign in again.') throw error;
        throw toChatError(error);
      }

      if (response.status === 401) throw new Error('Your session has expired. Please sign in again.');
      if (response.status === 403) throw new Error(await readResponseError(response, 'You do not have permission to use the assistant.'));
      if (!response.ok) throw new Error(await readResponseError(response, 'Failed to send your message.'));
      if (!response.body) throw new ChatStreamInterruptedError();

      try {
        await readSseStream(
          response.body,
          (event) => {
            const data = parseJson(event.data);

            switch (event.event) {
              case 'status':
                if (typeof data?.text === 'string' && data.text) onStatus?.(data.text);
                break;
              case 'token':
                if (typeof data?.text === 'string' && data.text) {
                  text += data.text;
                  onToken?.(data.text);
                }
                break;
              case 'actions':
                if (Array.isArray(data?.actions)) actions.push(...data.actions.filter(isAction));
                break;
              case 'error': {
                // not described in the API documentation yet: shown to the organizer if the backend sends it
                const message = [data?.text, data?.message, data?.detail].find((v) => typeof v === 'string' && v);
                throw new Error((message as string | undefined) ?? 'The assistant could not finish this request.');
              }
              case 'done':
                finished = true;
                return true; // stop reading
              default:
                break; // unknown events are ignored
            }
          },
          () => {
            receivedData = true;
            armIdleTimer(); // data arrived: restart the idle timer
          },
        );
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError' && !(error instanceof TypeError) && !timedOut && !signal?.aborted) {
          throw error; // an error sent by the backend (or one of our own errors)
        }
        throw toChatError(error);
      }

      if (!finished) throw new ChatStreamInterruptedError();
      return { text, actions };
    } finally {
      clearTimeout(idleTimer);
      signal?.removeEventListener('abort', onCallerAbort);
    }
  },

  // Runs a change that the AI proposed. Call this ONLY after the organizer pressed Confirm.
  // Uses the normal API client (login token and token refresh are handled there).
  executeAction: async (action: AssistantAction): Promise<unknown> => {
    const blockReason = getActionBlockReason(action);
    if (blockReason) throw new Error(blockReason);

    try {
      // form actions (for example updating an event) are sent as form data, like the Edit Event form does
      const isForm = getBodyKind(action) === 'form';
      const response = await API.request({
        method: action.method.toUpperCase(),
        url: action.path,
        data: isForm ? buildFormData(action.body) : (action.body ?? undefined),
        headers: isForm ? { 'Content-Type': 'multipart/form-data' } : undefined,
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const data = error.response.data;
        const message =
          typeof data === 'string' && data && !data.startsWith('<')
            ? data
            : data?.detail || data?.message || 'The change could not be applied.';
        throw new Error(message);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },
};
