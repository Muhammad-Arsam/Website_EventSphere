'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { publicService } from '@/api/publicService';
import { getStoredSessionId, getOrCreateSessionId, saveSessionId, touchSession, clearChat } from '@/utils/chatSession';
import { extractWhatsAppLink, hideWhatsAppLinkWhileStreaming } from '@/utils/chatHelpers';

import { CHAT_EMPTY_ANSWER_FALLBACK, CHAT_WHATSAPP_ONLY_TEXT, WHATSAPP_AUTO_OPEN } from './chatConstants';
import { ChatMsg } from './types';
import { historyToMessages } from './historyMapper';

export type HistoryStatus = 'idle' | 'loading' | 'ready' | 'error';

// idle      = nothing is running
// waiting   = the question was sent, no text has arrived yet (the typing loader is shown)
// streaming = the reply is arriving piece by piece (the reply bubble is growing)
type ChatPhase = 'idle' | 'waiting' | 'streaming';

interface UseEventChatOptions {
  eventId: string;
}

// All chat logic: messages, chat history from the server, session id, sending a question and reading the
// streamed reply, the WhatsApp card (link comes inside the AI reply), retry and "New chat".
// It has no screen code, so it can be read and tested on its own.
export function useEventChat({ eventId }: UseEventChatOptions) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<ChatPhase>('idle');
  const [historyStatus, setHistoryStatus] = useState<HistoryStatus>('idle');
  const isPending = phase === 'waiting'; // show the typing loader
  const isBusy = phase !== 'idle'; // block a second question

  const abortRef = useRef<AbortController | null>(null); // running question
  const historyAbortRef = useRef<AbortController | null>(null); // running history request
  const historyDoneRef = useRef(false); // true once the history is loaded (or there is nothing to load)
  const busyRef = useRef(false); // true from sending a question until its reply is finished
  const sessionIdRef = useRef('');
  const idCounter = useRef(0);

  const nextId = () => `m-${Date.now()}-${idCounter.current++}`;

  // ── cancel running requests when the page is closed ──
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      historyAbortRef.current?.abort();
    };
  }, []);

  // ── load the previous messages of this visitor (called when the chat is opened) ──
  // Only visitors who chatted before have a saved session id. For everyone else nothing is requested.
  const loadHistory = useCallback(async () => {
    if (historyDoneRef.current || historyAbortRef.current) return; // already loaded, or loading right now

    const sessionId = getStoredSessionId(eventId);
    if (!sessionId) {
      historyDoneRef.current = true;
      setHistoryStatus('ready');
      return;
    }

    sessionIdRef.current = sessionId;
    const controller = new AbortController();
    historyAbortRef.current = controller;
    setHistoryStatus('loading');

    try {
      const items = await publicService.getChatHistory(sessionId, controller.signal);
      if (controller.signal.aborted) return;
      setMessages((prev) => (prev.length ? prev : historyToMessages(items)));
      touchSession(eventId);
      historyDoneRef.current = true;
      setHistoryStatus('ready');
    } catch {
      if (controller.signal.aborted) return;
      setHistoryStatus('error'); // the visitor can try again, or just start chatting
    } finally {
      if (historyAbortRef.current === controller) historyAbortRef.current = null;
    }
  }, [eventId]);

  // ── stop typing animations and WhatsApp auto-open (called when the panel closes) ──
  const settleMessages = useCallback(() => {
    setMessages((prev) => prev.map((m) => ({ ...m, animate: false, autoOpen: false })));
  }, []);

  // ── new chat: stop running requests, forget the session. The next question starts a new session ──
  const startNewChat = () => {
    abortRef.current?.abort();
    historyAbortRef.current?.abort();
    historyAbortRef.current = null;
    historyDoneRef.current = true; // nothing to load for a new session
    setHistoryStatus('ready');
    busyRef.current = false;
    setPhase('idle');
    clearChat(eventId);
    sessionIdRef.current = '';
    setMessages([]);
    setInput('');
  };

  // ── message helpers ──
  const handleTypingDone = useCallback((id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id && m.animate ? { ...m, animate: false } : m)));
  }, []);

  const handleHandoffFinished = useCallback((id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id && m.autoOpen ? { ...m, autoOpen: false } : m)));
  }, []);

  // ── send a question and show the streamed reply ──
  const send = useCallback(
    async (rawText: string, isRetry = false) => {
      const text = rawText.trim();
      if (!text || busyRef.current || historyStatus === 'loading') return;

      busyRef.current = true;
      setInput('');
      if (!isRetry) {
        setMessages((prev) => [...prev, { id: nextId(), role: 'user', text, time: Date.now() }]);
      }
      setPhase('waiting');

      const controller = new AbortController();
      abortRef.current = controller;

      let botId: string | null = null; // the reply bubble (created when the first text arrives)
      let rawReply = ''; // everything received so far

      // Shows the text received so far. The first call creates the bubble, the next calls grow it.
      const showStreamedText = () => {
        const visible = hideWhatsAppLinkWhileStreaming(rawReply);
        if (botId === null) {
          if (!visible.trim()) return; // nothing to show yet: the typing loader stays
          const id = nextId();
          botId = id;
          setMessages((prev) => [...prev, { id, role: 'bot', text: visible, time: Date.now(), streaming: true }]);
          setPhase('streaming');
          return;
        }
        const id = botId;
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: visible } : m)));
      };

      // The reply is complete (or stopped): final text, and the WhatsApp card if the reply has a link.
      const finishReply = (complete: boolean) => {
        const { text: replyText, link } = extractWhatsAppLink(rawReply);
        const finalText = replyText.trim() || (link ? CHAT_WHATSAPP_ONLY_TEXT : complete ? CHAT_EMPTY_ANSWER_FALLBACK : '');
        const handoff = link ?? undefined;
        const id = botId;

        if (id !== null) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === id
                ? { ...m, text: finalText, streaming: false, handoffLink: handoff, autoOpen: !!handoff && WHATSAPP_AUTO_OPEN }
                : m,
            ),
          );
        } else if (finalText) {
          setMessages((prev) => [
            ...prev,
            {
              id: nextId(),
              role: 'bot',
              text: finalText,
              time: Date.now(),
              handoffLink: handoff,
              autoOpen: !!handoff && WHATSAPP_AUTO_OPEN,
            },
          ]);
        }
      };

      try {
        // Created with the first question and saved in the browser; the same value is sent with every message.
        if (sessionIdRef.current) touchSession(eventId);
        else sessionIdRef.current = getOrCreateSessionId(eventId);

        const result = await publicService.streamChatMessage(
          eventId,
          { message: text, session_id: sessionIdRef.current },
          {
            signal: controller.signal,
            onToken: (piece) => {
              if (controller.signal.aborted) return;
              rawReply += piece;
              showStreamedText();
            },
          },
        );
        if (controller.signal.aborted) return;

        // Use the session id that the backend confirms (normally it is the same one we sent).
        if (result.sessionId && result.sessionId.toLowerCase() !== sessionIdRef.current.toLowerCase()) {
          sessionIdRef.current = result.sessionId;
          saveSessionId(eventId, result.sessionId);
        }

        rawReply = result.text || rawReply;
        finishReply(true);
      } catch (err) {
        if (controller.signal.aborted) return;

        // Keep what already arrived (without the typing caret), then show the error with a "Try again" button.
        if (botId !== null) finishReply(false);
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
        }
      }
    },
    [eventId, historyStatus],
  );

  const handleRetry = (msg: ChatMsg) => {
    if (!msg.retryText || busyRef.current) return;
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    send(msg.retryText, true);
  };

  return {
    messages,
    input,
    setInput,
    isPending,
    isBusy,
    historyStatus,
    loadHistory,
    send,
    handleRetry,
    startNewChat,
    handleTypingDone,
    handleHandoffFinished,
    settleMessages,
  };
}