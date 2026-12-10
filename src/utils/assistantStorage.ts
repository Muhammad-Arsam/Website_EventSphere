import { ChatMsg } from '@/components/chatbot/parts/types';
import { AssistantActionItem, AssistantActionStatus } from '@/types/assistant.types';

// The organizer assistant chats are not saved in the database, so they are saved here, in the browser.
// - one chat per organization (key = prefix + organization id)
// - kept for 7 days after the last activity, then deleted
// - at most 60 messages are kept (the oldest are dropped)
// - removed when the organizer logs out (see removeToken in utils/token.ts)

export const ASSISTANT_STORAGE_PREFIX = 'eventsphere_assistant_v1_';
export const ASSISTANT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_STORED_MESSAGES = 60;

interface StoredChat {
  updatedAt: number;
  messages: ChatMsg[];
}

const keyFor = (scope: string) => `${ASSISTANT_STORAGE_PREFIX}${scope}`;

const ACTION_STATUSES: AssistantActionStatus[] = ['pending', 'running', 'done', 'failed', 'dismissed', 'superseded'];

const isString = (v: unknown): v is string => typeof v === 'string';

// Checks one saved action. A request that was "running" when the page closed may or may not have reached
// the server, so it is shown as failed with a clear note (the organizer decides whether to try again).
const readAction = (raw: unknown): AssistantActionItem | null => {
  if (!raw || typeof raw !== 'object') return null;
  const a = raw as Partial<AssistantActionItem>;
  if (!isString(a.id) || !isString(a.tool) || !isString(a.title) || !isString(a.summary)) return null;
  if (!isString(a.method) || !isString(a.path)) return null;

  let status: AssistantActionStatus = ACTION_STATUSES.includes(a.status as AssistantActionStatus)
    ? (a.status as AssistantActionStatus)
    : 'failed';
  let errorMessage = isString(a.errorMessage) ? a.errorMessage : undefined;
  if (status === 'running') {
    status = 'failed';
    errorMessage = 'The page was closed before this finished. Please check your events before trying again.';
  }

  return {
    id: a.id,
    tool: a.tool,
    title: a.title,
    summary: a.summary,
    method: a.method,
    path: a.path,
    bodyType: isString(a.bodyType) ? a.bodyType : undefined,
    body: a.body,
    danger: isString(a.danger) ? a.danger : undefined,
    status,
    errorMessage,
    resultLink: isString(a.resultLink) ? a.resultLink : undefined,
  };
};

const readMessage = (raw: unknown): ChatMsg | null => {
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Partial<ChatMsg>;
  if (!isString(m.id) || !isString(m.text) || (m.role !== 'user' && m.role !== 'bot')) return null;

  const actions = Array.isArray(m.actions)
    ? m.actions.map(readAction).filter((a): a is AssistantActionItem => a !== null)
    : undefined;

  return {
    id: m.id,
    role: m.role,
    text: m.text,
    kind: m.kind === 'error' ? 'error' : 'normal',
    time: typeof m.time === 'number' ? m.time : Date.now(),
    retryText: isString(m.retryText) ? m.retryText : undefined,
    actions: actions && actions.length > 0 ? actions : undefined,
    // nothing is animated or streamed after a reload
    animate: false,
    streaming: false,
  };
};

export const loadAssistantChat = (scope: string): ChatMsg[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(keyFor(scope));
    if (!raw) return [];

    const stored = JSON.parse(raw) as Partial<StoredChat>;
    const expired = typeof stored.updatedAt !== 'number' || Date.now() - stored.updatedAt > ASSISTANT_TTL_MS;
    if (expired || !Array.isArray(stored.messages)) {
      localStorage.removeItem(keyFor(scope));
      return [];
    }
    return stored.messages.map(readMessage).filter((m): m is ChatMsg => m !== null);
  } catch {
    return []; // broken data or storage not available: start with an empty chat
  }
};

// Saves the chat and renews the 7 days. An empty chat removes the saved data.
export const saveAssistantChat = (scope: string, messages: ChatMsg[]): void => {
  if (typeof window === 'undefined') return;
  try {
    const usable = messages.filter((m) => !m.streaming).slice(-MAX_STORED_MESSAGES);
    if (usable.length === 0) {
      localStorage.removeItem(keyFor(scope));
      return;
    }
    const data: StoredChat = { updatedAt: Date.now(), messages: usable };
    try {
      localStorage.setItem(keyFor(scope), JSON.stringify(data));
    } catch {
      // storage is full: keep only the latest messages
      localStorage.setItem(keyFor(scope), JSON.stringify({ ...data, messages: usable.slice(-20) }));
    }
  } catch {
    // storage blocked or full: the chat still works, it is just not saved
  }
};

// Removes the saved assistant chats of every organization (used on logout).
export const clearAllAssistantChats = (): void => {
  if (typeof window === 'undefined') return;
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(ASSISTANT_STORAGE_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // ignore
  }
};
