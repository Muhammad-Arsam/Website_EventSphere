'use client';

// Small shared pieces for the tabs of the event details page (Agenda, Tickets, Discounts, Sponsors, Publishing).
// They only use the EventSphere colors (brand green + gray) and are intentionally calm:
// white panels, soft borders, one green action button. No hero banners and no KPI cards here.

import React from 'react';
import { Plus } from 'lucide-react';

export const PANEL =
  'rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-white/3';

export const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 rounded-2xl bg-linear-to-br from-brand-600 to-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-brand-950/15 transition-all hover:from-brand-700 hover:to-brand-600 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60';

export const INPUT =
  'w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white';

const BLOCK = 'animate-pulse rounded-xl bg-gray-200/80 dark:bg-white/10';

/* Title on the left, one green action button on the right */
export function TabHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  count,
}: {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  count?: number;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">{title}</h3>
          {typeof count === 'number' && (
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
              {count}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
      </div>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className={`${PRIMARY_BTN} w-full sm:w-auto`}>
          <Plus className="h-4 w-4" /> {actionLabel}
        </button>
      )}
    </div>
  );
}

/* Shown when a tab has nothing yet */
export function TabEmpty({
  icon: Icon,
  title,
  text,
  actionLabel,
  onAction,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-brand-200 bg-white/80 p-8 text-center dark:border-brand-500/30 dark:bg-white/3">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: 'radial-gradient(rgba(47,160,132,0.12) 1px, transparent 1px)', backgroundSize: '20px 20px' }}
        aria-hidden="true"
      />
      <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-brand-50 to-brand-100 text-brand-600 shadow-sm ring-1 ring-brand-100 dark:from-brand-500/20 dark:to-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="relative mb-2 text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
      <p className="relative mb-6 max-w-md text-sm text-gray-500 dark:text-gray-400">{text}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className={`${PRIMARY_BTN} relative`}>
          <Plus className="h-4 w-4" /> {actionLabel}
        </button>
      )}
    </div>
  );
}

/* Loading placeholder: a header and a few list rows (same shape as the real rows) */
export function TabSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className={`${BLOCK} h-6 w-40`} />
          <div className={`${BLOCK} h-4 w-64 max-w-full`} />
        </div>
        <div className={`${BLOCK} hidden h-11 w-40 rounded-2xl sm:block`} />
      </div>
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className={`${PANEL} flex items-center gap-4 p-5`}>
            <div className={`${BLOCK} h-16 w-16 shrink-0 rounded-2xl`} />
            <div className="flex-1 space-y-2.5">
              <div className={`${BLOCK} h-5 w-1/3`} />
              <div className={`${BLOCK} h-4 w-2/3`} />
              <div className={`${BLOCK} h-2.5 w-full rounded-full`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Round icon buttons used on cards (edit / delete) */
export const ICON_BTN =
  'flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all hover:scale-105 active:scale-95 dark:border-gray-700 dark:bg-gray-900';
export const ICON_BTN_EDIT = `${ICON_BTN} hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/15`;
export const ICON_BTN_DELETE = `${ICON_BTN} hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10`;
