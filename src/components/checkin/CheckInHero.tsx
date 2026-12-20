'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarClock, RefreshCw, ScanLine } from 'lucide-react';
import type { EventResponse } from '@/types/event.types';
import EventPicker from '@/components/forecast/parts/EventPicker';
import { useAppRole } from '@/context/AccessContext';
import { formatShortDate } from '@/components/eventsOversight/eventsHelpers';

interface Props {
  events: EventResponse[];
  selectedEvent: EventResponse | undefined;
  selectedEventId: string;
  onSelect: (id: string) => void;
  isScanning: boolean;
  loading: boolean;
  onReload: () => void;
}

const CHIP = 'inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md';

// Same hero as Dashboard, Demand Forecast, Orders and Tickets (same event picker, same refresh button).
// z-30 keeps the event dropdown on top of the cards below it.
export default function CheckInHero({ events, selectedEvent, selectedEventId, onSelect, isScanning, loading, onReload }: Props) {
  const reduceMotion = useReducedMotion();
  const { isTeamMember } = useAppRole(); // team members cannot open the Tickets page

  return (
    <div className="relative z-30 rounded-3xl bg-linear-to-br from-brand-950 via-brand-800 to-brand-900 p-6 text-white shadow-xl sm:p-8">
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
        <svg className="absolute bottom-0 right-0 hidden h-40 w-[420px] opacity-60 md:block" viewBox="0 0 420 160" fill="none">
          <motion.path
            d="M0 140 C 50 138, 80 120, 130 112 S 210 80, 250 70 S 340 40, 420 14"
            stroke="#6FCF97" strokeWidth="3" strokeLinecap="round"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
          />
          <circle cx="250" cy="70" r="5" fill="#fff" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={CHIP}>
              <ScanLine className="h-3.5 w-3.5" />
              Ticket Check-In
            </span>
            {selectedEvent && (
              <span className={CHIP}>
                <CalendarClock className="h-3.5 w-3.5" />
                {formatShortDate(selectedEvent.startDateTime)}
              </span>
            )}
            {isScanning && (
              <span className={CHIP}>
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-300 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-300" />
                </span>
                Scanner live
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight lg:text-4xl">
            {selectedEvent?.title ?? 'Ticket Check-In'}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            Scan an attendee&apos;s QR code to check them in. Each ticket can only be used once.
          </p>
          {!isTeamMember && (
            <Link
              href="/tickets"
              className="mt-4 inline-flex text-sm font-semibold text-brand-200 underline-offset-4 transition hover:text-white hover:underline"
            >
              View all tickets
            </Link>
          )}
        </div>

        <div className="flex w-full items-end gap-2 lg:w-auto">
          <EventPicker events={events} selectedId={selectedEventId} onSelect={onSelect} />
          <button
            type="button"
            onClick={onReload}
            disabled={loading}
            aria-label="Refresh check-in counts"
            title="Refresh check-in counts"
            className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-2xl border border-brand-300/30 bg-brand-400/15 text-brand-100 backdrop-blur-xl transition hover:bg-brand-400/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
