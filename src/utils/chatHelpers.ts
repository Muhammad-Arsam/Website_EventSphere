// ---------- WhatsApp link inside the AI reply ----------
// When the AI cannot answer (or something goes wrong), the backend writes the reply itself and puts the
// organizer's WhatsApp number and a wa.me link inside the text, for example:
//   "I don't have that information. You can ask the event organizer directly on WhatsApp: +923215689756
//    https://wa.me/923215689756?text=what%20is%20the%20refund%20policy%3F%3F"
// We take that link out of the text and show it in the WhatsApp card instead.

// Only WhatsApp links are accepted (never any other website).
const WA_URL_SOURCE = String.raw`https?:\/\/(?:wa\.me|api\.whatsapp\.com)\/[^\s<>()\[\]"']*`;
const WA_MARKDOWN_LINK = new RegExp(String.raw`\[[^\]]*\]\(\s*(${WA_URL_SOURCE})\s*\)`, 'gi');
const WA_PLAIN_LINK = new RegExp(WA_URL_SOURCE, 'gi');

// What a link can start with. Used to hide a link that is still being typed while the reply streams in.
const WA_LINK_STARTS = ['https://wa.me/', 'http://wa.me/', 'https://api.whatsapp.com/', 'http://api.whatsapp.com/'];
const WA_LINK_START_PATTERN = /https?:\/\/(?:wa\.me|api\.whatsapp\.com)/i;

const trimLinkEnd = (url: string): string => url.replace(/[.,;:!]+$/, '');

const tidyText = (text: string): string =>
  text
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

// Complete reply: returns the text without the WhatsApp link, and the link itself (null if there is none).
export const extractWhatsAppLink = (text: string): { text: string; link: string | null } => {
  let link: string | null = null;

  const withoutMarkdownLinks = text.replace(WA_MARKDOWN_LINK, (_match, url: string) => {
    if (!link) link = trimLinkEnd(url);
    return '';
  });

  const withoutLinks = withoutMarkdownLinks.replace(WA_PLAIN_LINK, (url: string) => {
    const clean = trimLinkEnd(url);
    if (!link) link = clean;
    // keep punctuation that came right after the link (for example the final full stop)
    return url.slice(clean.length);
  });

  return { text: link ? tidyText(withoutLinks) : text, link };
};

// Reply that is still streaming: hides a WhatsApp link (complete or half typed) so the visitor never
// sees a long raw URL appear and then disappear. The card shows it when the reply is complete.
export const hideWhatsAppLinkWhileStreaming = (text: string): string => {
  const found = WA_LINK_START_PATTERN.exec(text);
  if (found) {
    return text
      .slice(0, found.index)
      .replace(/\[[^\]]*\]\(\s*$/, '') // "[Chat on WhatsApp](" before the link
      .trimEnd();
  }

  // The end of the text may be the first letters of a link ("ht", "https://wa" ...).
  // A link always starts at the beginning of the text or after a space / new line.
  const longest = Math.min(text.length, Math.max(...WA_LINK_STARTS.map((s) => s.length)) - 1);
  for (let size = longest; size >= 1; size--) {
    const tail = text.slice(-size).toLowerCase();
    const before = text[text.length - size - 1];
    const startsLikeLink = size === text.length || (before !== undefined && /\s/.test(before));
    if (startsLikeLink && WA_LINK_STARTS.some((s) => s.startsWith(tail))) {
      return text.slice(0, text.length - size).trimEnd();
    }
  }
  return text;
};
