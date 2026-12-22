import axios from 'axios';
import API from '@/api/api.config';
import {
  PublicEventCard,
  PublicEventPageResponse,
  CheckoutRequest,
  CheckoutResponse,
  ValidatePromoCodeResponse,
  RecoverTicketsResponse,
} from '@/types/event.types';
import { EventTemplateData, ThemeConfigJson } from '@/types/template.types';
import {
  ChatMessageRequest,
  ChatStreamEvent,
  ChatStreamResult,
  ChatHistoryItem,
} from '@/types/chat.types';
import { clearAttempt, getIdempotencyKey } from '@/utils/checkoutAttempt';

// Public chat history calls use their own axios instance: no login token and no
// refresh/redirect-to-signin logic, so visitors are never sent to /signin.
const publicChatClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// No data at all came from the stream for too long.
export class ChatTimeoutError extends Error {
  constructor() {
    super('The assistant is taking too long to reply. Please try again.');
    this.name = 'ChatTimeoutError';
  }
}

// The connection closed before the backend sent its final "done" event (the reply may be incomplete).
export class ChatStreamInterruptedError extends Error {
  constructor() {
    super('The connection was interrupted before the reply finished. Please try again.');
    this.name = 'ChatStreamInterruptedError';
  }
}

// If the backend sends nothing for this long, we stop waiting.
const CHAT_STREAM_IDLE_TIMEOUT_MS = 180000; // 3 minutes (same wait time as the old polling flow)

// Reads the error text of a failed (non 2xx) stream request.
const readStreamErrorMessage = async (response: Response): Promise<string> => {
  const fallback = 'Failed to send your message.';
  try {
    const raw = (await response.text()).trim();
    if (!raw) return fallback;
    try {
      const body = JSON.parse(raw) as { detail?: unknown; message?: unknown };
      if (typeof body.detail === 'string' && body.detail) return body.detail;
      if (typeof body.message === 'string' && body.message) return body.message;
      return fallback;
    } catch {
      // plain text body (but never show a whole HTML error page to the visitor)
      return raw.length <= 200 && !raw.startsWith('<') ? raw : fallback;
    }
  } catch {
    return fallback;
  }
};

export const publicService = {
  getPublishedEvents: async (): Promise<PublicEventCard[]> => {
    try {
      const response = await API.get<PublicEventCard[]>('/api/public/get-published-events');
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const backendMessage = error.response.data?.detail || 'Failed to fetch published events.';
        throw new Error(backendMessage);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },

  getEventBySlug: async (slug: string): Promise<PublicEventPageResponse> => {
    try {
      const response = await API.get<PublicEventPageResponse>(`/api/public/event/${slug}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const backendMessage = error.response.data?.detail || 'Failed to fetch event page.';
        throw new Error(backendMessage);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },

  checkout: async (eventId: string, payload: CheckoutRequest, retries = 3): Promise<CheckoutResponse> => {
    const idempotencyKey = getIdempotencyKey(eventId, JSON.stringify(payload));
    try {
      const response = await API.post<CheckoutResponse>(
        `/api/public/checkout/${eventId}`,
        payload,
        { headers: { 'Idempotency-Key': idempotencyKey } },
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const backendMessage =
          error.response.data?.detail ||
          error.response.data?.message ||
          'Checkout failed. Please try again.';
        // The first request is still running: retry with the same key.
        if (retries > 0 && backendMessage.includes('CHECKOUT_IN_PROGRESS')) {
          await new Promise((resolve) => setTimeout(resolve, 3000));
          return publicService.checkout(eventId, payload, retries - 1);
        }
        if (backendMessage.includes('CHECKOUT_CLOSED')) clearAttempt();
        throw new Error(backendMessage);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },

  validatePromoCode: async (eventId: string, code: string): Promise<ValidatePromoCodeResponse> => {
    try {
      const response = await API.get<ValidatePromoCodeResponse>(
        `/api/public/discount-code/validate/${eventId}`,
        { params: { code } }
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const backendMessage = error.response.data?.detail || 'Failed to validate promo code.';
        throw new Error(backendMessage);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },

  parseThemeConfig: (themeConfigJson: string): ThemeConfigJson | null => {
    try {
      return JSON.parse(themeConfigJson) as ThemeConfigJson;
    } catch {
      return null;
    }
  },

  assembleTemplateData: (response: PublicEventPageResponse): EventTemplateData | null => {
    if (!response.landingPageDesign?.themeConfigJson) {
      return null;
    }

    let theme: ThemeConfigJson;
    try {
      theme = JSON.parse(response.landingPageDesign.themeConfigJson) as ThemeConfigJson;
    } catch {
      return null;
    }

    if (!theme.templateName) {
      return null;
    }

    return {
      eventId: response.eventDetails.id,
      title: response.eventDetails.title,
      description: response.eventDetails.description,
      imageUrl: response.eventDetails.imageUrl,
      startDatetime: response.eventDetails.startDatetime,
      endDatetime: response.eventDetails.endDatetime,
      venueName: response.eventDetails.venueName,
      formattedAddress: response.eventDetails.formattedAddress,
      tags: response.eventDetails.searchTags ?? [],
      primaryColor: theme.primaryColor ?? '#06b6d4',
      secondaryColor: theme.secondaryColor ?? '#3b82f6',
      backgroundColor: theme.backgroundColor,
      fontStyle: theme.fontStyle,
      templateName: theme.templateName,
      organizerName: theme.organizerName ?? '',
      organizerEmail: theme.organizerEmail,
      organizerPhone: theme.organizerPhone,
      socialLinks: theme.socialLinks,
      enabledTabs: theme.enabledTabs,
      chatbotEnabled: theme.chatbotEnabled ?? false,
      tickets: response.tickets ?? [],
      agenda: response.agenda ?? [],
      sponsors: response.sponsors ?? [],
    };
  },

  recoverTickets: async (eventId: string, email: string): Promise<RecoverTicketsResponse> => {
    try {
      const response = await API.post<RecoverTicketsResponse>(
        `/api/public/tickets/recover/${eventId}`,
        { email }
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const backendMessage = error.response.data?.detail || 'Failed to recover tickets.';
        throw new Error(backendMessage);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },

  // --- CHATBOT (public, streaming) ---
  // POST /api/public/event/{eventId}/chat/stream answers with Server-Sent Events (text/event-stream):
  //   data:{"t":"piece of the reply"}                       (many times)
  //   data:{"done":true,"session_id":"..."}                  (last event)
  // It is a POST request, so the browser's EventSource cannot be used. We read the stream with fetch.
  // onToken is called for every text piece. The promise resolves with the full text after the "done" event.
  streamChatMessage: async (
    eventId: string,
    payload: ChatMessageRequest,
    options: { signal?: AbortSignal; onToken?: (piece: string) => void } = {},
  ): Promise<ChatStreamResult> => {
    const { signal, onToken } = options;
    const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/+$/, '');
    const url = `${baseUrl}/api/public/event/${encodeURIComponent(eventId)}/chat/stream`;

    // Our own controller: it stops the request when the caller cancels OR when the idle timeout is reached.
    const controller = new AbortController();
    let timedOut = false;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const armIdleTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, CHAT_STREAM_IDLE_TIMEOUT_MS);
    };
    const onCallerAbort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    else signal?.addEventListener('abort', onCallerAbort, { once: true });

    // Turns a low level error into the right error for the chat screen.
    const toChatError = (error: unknown, receivedData: boolean): Error => {
      if (timedOut) return new ChatTimeoutError();
      if (signal?.aborted) return new Error('Request cancelled.');
      if (error instanceof Error && (error.name === 'ChatStreamInterruptedError' || error.name === 'ChatTimeoutError')) {
        return error;
      }
      return receivedData
        ? new ChatStreamInterruptedError()
        : new Error('Network error. Please check your connection.');
    };

    let text = '';
    let sessionId: string | undefined;
    let finished = false;
    let receivedData = false;

    // One SSE event = one or more "data:" lines. Unknown events and broken JSON are ignored.
    const handleEvent = (block: string) => {
      const dataLines = block
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).replace(/^ /, ''));
      if (dataLines.length === 0) return;

      let event: ChatStreamEvent;
      try {
        event = JSON.parse(dataLines.join('\n')) as ChatStreamEvent;
      } catch {
        return;
      }
      if (!event || typeof event !== 'object') return;

      if (typeof event.t === 'string' && event.t.length > 0) {
        text += event.t;
        onToken?.(event.t);
      }
      if (event.done === true) {
        finished = true;
        if (typeof event.session_id === 'string') sessionId = event.session_id;
      }
    };

    try {
      armIdleTimer();

      let response: Response;
      try {
        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } catch (error) {
        throw toChatError(error, false);
      }

      if (!response.ok) throw new Error(await readStreamErrorMessage(response));
      if (!response.body) throw new ChatStreamInterruptedError();

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      try {
        while (!finished) {
          const { value, done } = await reader.read();
          if (done) break;
          receivedData = true;
          armIdleTimer(); // data arrived: restart the idle timer

          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split(/\r?\n\r?\n/);
          buffer = blocks.pop() ?? ''; // the last block may be incomplete: keep it for the next chunk
          for (const block of blocks) {
            handleEvent(block);
            if (finished) break;
          }
        }
        buffer += decoder.decode();
        if (!finished && buffer.trim()) handleEvent(buffer);
      } catch (error) {
        throw toChatError(error, receivedData || text.length > 0);
      } finally {
        reader.cancel().catch(() => undefined); // free the connection (no problem if it is already closed)
      }

      if (!finished) throw new ChatStreamInterruptedError();
      return { text, sessionId };
    } finally {
      clearTimeout(idleTimer);
      signal?.removeEventListener('abort', onCallerAbort);
    }
  },

  getChatHistory: async (sessionId: string, signal?: AbortSignal): Promise<ChatHistoryItem[]> => {
    try {
      const response = await publicChatClient.get<ChatHistoryItem[]>(
        `/api/public/event/chat/history/${encodeURIComponent(sessionId)}`,
        { signal },
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      if (axios.isCancel(error)) throw new Error('Request cancelled.');
      if (axios.isAxiosError(error) && error.response) {
        if (error.response.status === 404) return [];
        const backendMessage =
          error.response.data?.detail ||
          error.response.data?.message ||
          'Failed to load the chat history.';
        throw new Error(backendMessage);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },
};
