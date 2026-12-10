import type { AssistantActionItem } from '@/types/assistant.types';

export interface ChatMsg {
  id: string;
  role: 'user' | 'bot';
  text: string;
  kind?: 'normal' | 'error';
  time: number;
  handoffLink?: string; // WhatsApp link taken from the AI reply (shows the WhatsApp card)
  animate?: boolean; // typing effect for a finished text (not used for streamed replies)
  streaming?: boolean; // true while the reply is still arriving from the stream
  retryText?: string;
  autoOpen?: boolean;
  actions?: AssistantActionItem[]; // organizer assistant: changes proposed by the AI, waiting for Confirm
}
