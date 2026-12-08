export const MAX_MESSAGE_LENGTH = 500; // frontend limit only, change if you like

export const SUGGESTIONS = [
  'What time does the event start?',
  'Where is the venue?',
  'What ticket options are available?',
  'What is the refund policy?',
];

// The stream ended but no text came (the backend normally always sends text).
export const CHAT_EMPTY_ANSWER_FALLBACK = 'Sorry, I do not have an answer for that.';

// The AI reply was only a WhatsApp link, so after we take the link out there is no text left.
export const CHAT_WHATSAPP_ONLY_TEXT = 'You can message the organizer directly on WhatsApp.';

// true  = the WhatsApp card counts down 4 seconds and opens WhatsApp by itself (visitor can press Cancel).
// false = the card only shows the "Continue on WhatsApp" button.
export const WHATSAPP_AUTO_OPEN = true;
