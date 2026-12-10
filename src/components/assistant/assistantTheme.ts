import { buildChatPalette, ChatPalette, withAlpha } from '../chatbot/chatTheme';

// The assistant uses the website's own brand colors (the green scale in globals.css) and follows the
// light / dark theme of the dashboard. It does NOT use landing page colors.
const BRAND_500 = '#2FA084'; // primary green
const BRAND_700 = '#1F6F5F'; // dark green
const BRAND_300 = '#6FCF97'; // light green

const LIGHT_BG = '#f4fbf9'; // brand-25
const DARK_BG = '#0a1815'; // deep green-black, close to the dark dashboard background

export const buildAssistantPalette = (isDark: boolean): ChatPalette => {
  // the shared builder creates all neutral colors (text, borders, bubbles...) from the three brand colors
  const base = buildChatPalette(BRAND_500, BRAND_300, isDark ? DARK_BG : LIGHT_BG);

  return {
    ...base,
    gradient: `linear-gradient(135deg, ${BRAND_500} 0%, ${BRAND_700} 100%)`,
    onGradient: '#ffffff',
    // same dark teal as the dashboard header, so the panel feels like part of the app
    headerGradient: 'linear-gradient(135deg, #0a2721 0%, #0b2f28 50%, #13443a 100%)',
    glow: withAlpha(BRAND_500, 0.5),
  };
};
