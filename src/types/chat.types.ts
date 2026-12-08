export interface ChatMessageRequest {
  message: string;
  session_id: string;
}

// One event of the stream (POST /api/public/event/{eventId}/chat/stream).
// Text pieces look like  data:{"t":"..."}   and the last event looks like  data:{"done":true,"session_id":"..."}
export interface ChatStreamEvent {
  t?: string;
  done?: boolean;
  session_id?: string;
}

export interface ChatStreamResult {
  text: string; // the full reply (all pieces joined)
  sessionId?: string; // session_id sent by the backend in the final "done" event
}

export interface ChatHistoryItem {
  content: string;
  role: 'user' | 'assistant';
  created_at: string;
}
