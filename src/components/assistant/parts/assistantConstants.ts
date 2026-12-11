import { CalendarPlus, Lightbulb, ListChecks } from 'lucide-react';

export const ASSISTANT_MAX_MESSAGE_LENGTH = 1000;

// How many earlier messages are sent to the AI with every question.
// The backend accepts 0 to 10 ("history: size must be between 0 and 10"), so never more than 10.
export const ASSISTANT_MAX_HISTORY_MESSAGES = 10;

export const ASSISTANT_TITLE = 'EventSphere Assistant';
export const ASSISTANT_SUBTITLE = 'AI assistant for organizers';
export const ASSISTANT_PLACEHOLDER = 'Tell me what you want to do…';
export const ASSISTANT_FOOTER_NOTE = 'AI can make mistakes. Chats stay on this device for 7 days.';
export const ASSISTANT_LAUNCHER_HINT = 'Need help with your events?';

// Rotating text of the loader, until the backend sends its own progress text.
export const ASSISTANT_TYPING_PHRASES = ['Thinking…', 'Working on it…'];

// Used when the reply has no text.
export const ASSISTANT_ACTIONS_ONLY_TEXT = 'Please review the proposed change below.';
export const ASSISTANT_EMPTY_REPLY_TEXT = 'Sorry, I could not come up with a reply. Please try again.';

// label = what the organizer sees, message = what is sent to the assistant
export const ASSISTANT_SUGGESTIONS = [
  { icon: CalendarPlus, label: 'Create a new event', message: 'I want to create a new event.' },
  { icon: ListChecks, label: 'What can you help me with?', message: 'What can you help me with?' },
  { icon: Lightbulb, label: 'Ideas for my next event', message: 'Give me some ideas for my next event.' },
];
