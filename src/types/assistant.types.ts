// Organizer AI assistant: POST /api/organizer/assistant/chat/stream

export interface AssistantHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantChatRequest {
  message: string;
  history: AssistantHistoryItem[];
}

// One proposed change, sent by the backend in the "actions" event.
// Nothing is executed until the organizer presses Confirm.
export interface AssistantAction {
  id: string;
  tool: string; // for example "prepare_create_draft_event"
  title: string;
  summary: string; // plain-language description shown to the organizer
  method: string; // POST | PUT | PATCH | DELETE
  path: string; // for example /api/event/create-draft/{organizationId}
  bodyType?: string; // "json"
  body?: unknown;
  danger?: string; // "normal" (other values are treated as a higher risk)
}

// pending    = waiting for the organizer
// running    = the request is being sent
// done       = the change was applied
// failed     = the backend refused it or the request failed (the organizer can try again)
// dismissed  = the organizer pressed Cancel
// superseded = the organizer sent a new message, so this old proposal is no longer used
export type AssistantActionStatus = 'pending' | 'running' | 'done' | 'failed' | 'dismissed' | 'superseded';

export interface AssistantActionItem extends AssistantAction {
  status: AssistantActionStatus;
  errorMessage?: string;
  resultLink?: string; // for example a link to the created event
}

export interface AssistantStreamResult {
  text: string; // the full reply (all "token" pieces joined)
  actions: AssistantAction[]; // proposed changes (can be empty)
}
