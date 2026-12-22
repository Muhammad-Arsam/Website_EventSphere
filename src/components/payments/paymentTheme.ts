// Colors for the Payment Settings page (full class names, so Tailwind can see them).
// They come from the same brand palette as every other page.

// Chip on the deep green hero
export const HERO_CHIP =
  'inline-flex max-w-full items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md';

// The small dot in front of a status value (on the green status cards)
export const STATUS_DOT = {
  ok: 'bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.9)]',
  warn: 'bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.9)]',
  idle: 'bg-white/40',
} as const;

export type StatusTone = keyof typeof STATUS_DOT;

// Inputs
export const INPUT =
  'h-11 w-full rounded-2xl border border-gray-200 bg-white pl-10 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-white';

// Buttons
export const BUTTON_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100';

export const BUTTON_OUTLINE =
  'inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/5';

export const BUTTON_DANGER =
  'inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100';
