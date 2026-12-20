'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarClock, CalendarDays, Plus, RefreshCw } from 'lucide-react';
import type { EventCounts } from '../eventsHelpers';
import { formatShortDate } from '../eventsHelpers';

interface Props {
  counts: EventCounts;
  organizationId: string | null;
  refreshing: boolean;
  onReload: () => void;
  readOnly?: boolean; // team members: no "Create New Event" button
}

const CHIP = 'inline-flex max-w-full items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md';

// Same look as the Dashboard, Demand Forecast and My Organization heroes.
export default function EventsHero({ counts, organizationId, refreshing, onReload, readOnly = false }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative rounded-3xl bg-linear-to-br from-brand-950 via-brand-800 to-brand-900 p-6 text-white shadow-xl sm:p-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-70"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        />
        <motion.div
          className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-300/30 blur-3xl"
          animate={reduceMotion ? undefined : { y: [0, 18, 0], x: [0, -12, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl"
          animate={reduceMotion ? undefined : { y: [0, -16, 0], x: [0, 14, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute -right-10 top-1/2 hidden size-72 -translate-y-1/2 rounded-full border-2 border-white/10 md:block" />
        <div className="absolute -right-2 top-1/2 hidden size-52 -translate-y-1/2 rounded-full border-2 border-white/10 md:block" />
      </div>

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={CHIP}>
              <CalendarDays className="h-3.5 w-3.5" />
              {counts.total} {counts.total === 1 ? 'event' : 'events'}
            </span>
            <span className="text-sm font-medium text-white/70">{readOnly ? 'Team workspace' : 'Organizer workspace'}</span>
          </div>

          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight lg:text-4xl">Events Oversight</h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            {readOnly ? "View your organization's events, drafts, and ticketing." : 'Manage your events, drafts, and ticketing.'}
          </p>

          {counts.nextEvent && (
            <div className="mt-5 flex flex-wrap gap-2">
              <span className={CHIP}>
                <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Next: {counts.nextEvent.title}</span>
                <span className="shrink-0 text-white/65">{formatShortDate(counts.nextEvent.startDateTime)}</span>
              </span>
            </div>
          )}
        </div>

        <div className="flex w-full items-center gap-2 lg:w-auto">
          {/* Only shown when the account has an organization (same rule as before) */}
          {organizationId && !readOnly && (
            <Link
              href="/events/create"
              className="inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-300 px-6 text-sm font-bold text-brand-950 shadow-lg shadow-brand-950/30 transition hover:bg-brand-200 active:scale-[0.98] lg:flex-none"
            >
              <Plus className="h-4 w-4" /> Create New Event
            </Link>
          )}
          <button
            type="button"
            onClick={onReload}
            disabled={refreshing}
            aria-label="Refresh events"
            title="Refresh events"
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border border-brand-300/30 bg-brand-400/15 text-brand-100 backdrop-blur-xl transition hover:bg-brand-400/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
