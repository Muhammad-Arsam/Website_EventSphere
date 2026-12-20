// Colors for the Team Members page (full class names, so Tailwind can see them).
// They come from the same brand palette as every other page.

// Avatar backgrounds. Every member always gets the same one (it is picked from the member id).
export const AVATAR_GRADIENTS = [
  'from-brand-700 to-brand-400',
  'from-brand-800 to-brand-500',
  'from-brand-900 to-brand-600',
  'from-emerald-700 to-emerald-400',
  'from-teal-700 to-teal-400',
  'from-sky-700 to-sky-400',
];

export const ROLE_CHIP =
  'bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30';

export const NEW_CHIP =
  'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30';

// Buttons on a member card
export const CARD_BUTTON_BRAND =
  'border-brand-200 bg-brand-25 text-brand-700 hover:border-brand-500 hover:bg-brand-500 hover:text-white dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500 dark:hover:text-white';

export const CARD_BUTTON_DANGER =
  'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-600 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white';

// Hero chip (on the deep green hero)
export const HERO_CHIP =
  'inline-flex max-w-full items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md';
