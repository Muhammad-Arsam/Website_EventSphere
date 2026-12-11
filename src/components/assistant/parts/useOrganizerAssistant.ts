'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { assistantService } from '@/api/assistantService';
import { AssistantActionItem, AssistantHistoryItem } from '@/types/assistant.types';
import { describeActionForHistory, getActionResultLink } from '@/utils/assistantActions';
import { loadAssistantChat, saveAssistantChat } from '@/utils/assistantStorage';
import { notifyDataChanged } from '@/utils/dataSync';

import { ChatMsg } from '../../chatbot/parts/types';
import {
  ASSISTANT_ACTIONS_ONLY_TEXT,
  ASSISTANT_EMPTY_REPLY_TEXT,
  ASSISTANT_MAX_HISTORY_MESSAGES,
} from './assistantConstants';

// idle      = nothing is running
// waiting   = the question was sent, no text has arrived yet (the loader with the progress text is shown)
// streaming = the reply is arriving piece by piece (the reply bubble is growing)
type AssistantPhase = 'idle' | 'waiting' | 'streaming';

// The earlier messages that are sent to the AI. Error bubbles are not part of the conversation.
// The result of each proposed change is added as a short note, so the AI knows what the organizer did with it.
const buildHistory = (messages: ChatMsg[]): AssistantHistoryItem[] => {
  const history: AssistantHistoryItem[] = [];

  for (const m of messages) {
    if (m.kind === 'error' || m.streaming) continue;

    let content = m.text;
    if (m.role === 'bot' && m.actions?.length) {
      const notes = m.actions.map((a) => describeActionForHistory(a.title, a.status, a.errorMessage));
      content = [content, ...notes].join('\n');
    }
    if (!content.trim()) continue;

    history.push({ role: m.role === 'user' ? 'user' : 'assistant', content });
  }

  const recent = history.slice(-ASSISTANT_MAX_HISTORY_MESSAGES);
  while (recent.length > 0 && recent[0].role !== 'user') recent.shift(); // a conversation starts with the organizer
  return recent;
};

// A new question replaces the earlier proposals that were never confirmed.
const supersedePending = (messages: ChatMsg[]): ChatMsg[] =>
  messages.map((m) =>
    m.actions?.some((a) => a.status === 'pending')
      ? { ...m, actions: m.actions.map((a) => (a.status === 'pending' ? { ...a, status: 'superseded' as const } : a)) }
      : m,
  );

interface UseOrganizerAssistantOptions {
  scope: string; // the organization id: one saved chat per organization
}

// All assistant logic: messages (saved in the browser for 7 days), sending a question, reading the streamed
// reply, the proposed changes (Confirm / Cancel), retry and "New chat".
// It has no screen code, so it can be read and tested on its own.
export function useOrganizerAssistant({ scope }: UseOrganizerAssistantOptions) {
  const [messages, setMessages] = useState<ChatMsg[]>(() => loadAssistantChat(scope));
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<AssistantPhase>('idle');
  const [status, setStatus] = useState('');
  const isPending = phase === 'waiting'; // show the loader
  const isBusy = phase !== 'idle'; // block a second question

  const abortRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  const runningActions = useRef<Set<string>>(new Set()); // changes that are being applied right now
  const loadedMessagesRef = useRef(messages); // the chat as it was loaded (not saved again until it changes)
  const idCounter = useRef(0);

  const nextId = () => `a-${Date.now().toString(36)}-${idCounter.current++}`;

  // ── save the chat in the browser (not while a reply is arriving) ──
  useEffect(() => {
    if (phase !== 'idle' || messages === loadedMessagesRef.current) return;
    saveAssistantChat(scope, messages);
  }, [messages, phase, scope]);

  // ── cancel the running request when the widget goes away ──
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // ── message helpers ──
  const settleMessages = useCallback(() => {
    setMessages((prev) => prev.map((m) => (m.animate ? { ...m, animate: false } : m)));
  }, []);

  const handleTypingDone = useCallback((id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id && m.animate ? { ...m, animate: false } : m)));
  }, []);

  const startNewChat = () => {
    abortRef.current?.abort();
    busyRef.current = false;
    setPhase('idle');
    setStatus('');
    setMessages([]); // the effect above removes the saved chat
    setInput('');
  };

  // ── send a question and show the streamed reply ──
  const send = useCallback(
    async (rawText: string, isRetry = false) => {
      const text = rawText.trim();
      if (!text || busyRef.current) return;

      busyRef.current = true;
      setInput('');
      setStatus('');

      // what the AI already knows: everything before this question
      let earlier = messages;
      if (isRetry) {
        const lastUser = earlier.map((m) => m.role).lastIndexOf('user');
        earlier = lastUser === -1 ? [] : earlier.slice(0, lastUser);
      }
      const history = buildHistory(earlier);

      if (!isRetry) {
        setMessages((prev) => [...supersedePending(prev), { id: nextId(), role: 'user', text, time: Date.now() }]);
      }
      setPhase('waiting');

      const controller = new AbortController();
      abortRef.current = controller;

      let botId: string | null = null; // the reply bubble (created when the first text arrives)
      let reply = ''; // everything received so far

      const showStreamedText = () => {
        if (botId === null) {
          if (!reply.trim()) return; // nothing to show yet: the loader stays
          const id = nextId();
          botId = id;
          setMessages((prev) => [...prev, { id, role: 'bot', text: reply, time: Date.now(), streaming: true }]);
          setPhase('streaming');
          return;
        }
        const id = botId;
        const current = reply;
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: current } : m)));
      };

      const finishReply = (complete: boolean, proposed: AssistantActionItem[]) => {
        const finalText = reply.trim() || (proposed.length ? ASSISTANT_ACTIONS_ONLY_TEXT : complete ? ASSISTANT_EMPTY_REPLY_TEXT : '');
        const id = botId;
        const actions = proposed.length ? proposed : undefined;

        if (id !== null) {
          setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: finalText, streaming: false, actions } : m)));
        } else if (finalText) {
          setMessages((prev) => [...prev, { id: nextId(), role: 'bot', text: finalText, time: Date.now(), actions }]);
        }
      };

      try {
        const result = await assistantService.streamMessage(
          { message: text, history },
          {
            signal: controller.signal,
            onStatus: (statusText) => {
              if (!controller.signal.aborted) setStatus(statusText);
            },
            onToken: (piece) => {
              if (controller.signal.aborted) return;
              reply += piece;
              showStreamedText();
            },
          },
        );
        if (controller.signal.aborted) return;

        reply = result.text || reply;
        finishReply(
          true,
          result.actions.map((a) => ({ ...a, status: 'pending' as const })),
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        // Keep what already arrived (without the typing caret). Proposed changes of a broken reply are never shown.
        if (botId !== null) finishReply(false, []);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: 'bot',
            kind: 'error',
            text: err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.',
            time: Date.now(),
            animate: true,
            retryText: text,
          },
        ]);
      } finally {
        if (!controller.signal.aborted) {
          busyRef.current = false;
          setPhase('idle');
          setStatus('');
        }
      }
    },
    [messages],
  );

  const handleRetry = (msg: ChatMsg) => {
    if (!msg.retryText || busyRef.current) return;
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    send(msg.retryText, true);
  };

  // ── proposed changes ──
  const updateAction = useCallback((messageId: string, actionId: string, patch: Partial<AssistantActionItem>) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, actions: m.actions?.map((a) => (a.id === actionId ? { ...a, ...patch } : a)) } : m,
      ),
    );
  }, []);

  // The organizer pressed Confirm: only now the change is sent to the backend.
  const confirmAction = useCallback(
    async (messageId: string, actionId: string) => {
      const action = messages.find((m) => m.id === messageId)?.actions?.find((a) => a.id === actionId);
      if (!action || (action.status !== 'pending' && action.status !== 'failed')) return;
      if (runningActions.current.has(actionId)) return; // never send the same change twice at the same time

      runningActions.current.add(actionId);
      updateAction(messageId, actionId, { status: 'running', errorMessage: undefined });

      try {
        const result = await assistantService.executeAction(action);
        updateAction(messageId, actionId, { status: 'done', resultLink: getActionResultLink(action, result) });
        // open pages (events list, event details, ticket tiers...) reload their data by themselves
        notifyDataChanged({ tool: action.tool, method: action.method, path: action.path });
      } catch (err) {
        updateAction(messageId, actionId, {
          status: 'failed',
          errorMessage: err instanceof Error && err.message ? err.message : 'The change could not be applied.',
        });
      } finally {
        runningActions.current.delete(actionId);
      }
    },
    [messages, updateAction],
  );

  const dismissAction = useCallback((messageId: string, actionId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
              ...m,
              actions: m.actions?.map((a) =>
                a.id === actionId && (a.status === 'pending' || a.status === 'failed') ? { ...a, status: 'dismissed' as const } : a,
              ),
            }
          : m,
      ),
    );
  }, []);

  return {
    messages,
    input,
    setInput,
    isPending,
    isBusy,
    status,
    send,
    handleRetry,
    startNewChat,
    handleTypingDone,
    settleMessages,
    confirmAction,
    dismissAction,
  };
}
