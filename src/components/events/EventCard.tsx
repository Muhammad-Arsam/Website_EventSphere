'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Clock, Image as ImageIcon, MapPin, Pencil, Tag } from 'lucide-react';
import { EventResponse } from '@/types/event.types';
import EditEventForm from './EditEventForm';
import {
  formatTime,
  getLocationText,
  getMonthDay,
  getPhase,
  getPhaseText,
  getStatusBucket,
  getStatusLabel,
  type EventPhase,
  type StatusBucket,
} from '@/components/eventsOversight/eventsHelpers';

interface EventCardProps {
  event: EventResponse;
  now?: number; // optional: the page passes one time for all cards
  readOnly?: boolean; // team members: no link to the event page and no edit button
}

// Small glass chips on top of the banner (they stay readable on any picture)
const CHIP =
  'inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md';

const STATUS_DOT: Record<StatusBucket, string> = {
  PUBLISHED: 'bg-brand-300',
  DRAFT: 'bg-amber-300',
  OTHER: 'bg-gray-300',
};

const PHASE_DOT: Record<EventPhase, string> = {
  upcoming: 'bg-sky-300',
  live: 'bg-brand-300',
  ended: 'bg-gray-300',
  unknown: 'bg-gray-300',
};

export default function EventCard({ event, now, readOnly = false }: EventCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'error'>(event.imageUrl ? 'loading' : 'error');
  const [fallbackNow] = useState(() => Date.now());

  const currentTime = now ?? fallbackNow;
  const bucket = getStatusBucket(event.status);
  const phase = getPhase(event, currentTime);
  const { month, day } = getMonthDay(event.startDateTime);
  const time = formatTime(event.startDateTime);
  const isEnded = phase === 'ended';
  const interactive = !readOnly;

  return (
    <>
      <article
        className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm transition-all duration-300 dark:border-gray-800 dark:bg-white/3 ${
          interactive
            ? 'hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-950/10 dark:hover:border-brand-500/30'
            : ''
        }`}
      >
        {/* Clickable area: opens the event details page (team members get a plain, non-clickable card) */}
        <CardBody readOnly={readOnly} eventId={event.id} title={event.title}>
          {/* Banner */}
          <div className="relative h-44 w-full overflow-hidden bg-linear-to-br from-brand-100 via-brand-50 to-brand-25 dark:from-brand-900/70 dark:via-brand-950 dark:to-brand-900/40">
            {event.imageUrl && imageState !== 'error' ? (
              <>
                {imageState === 'loading' && (
                  <div className="absolute inset-0 animate-pulse bg-brand-100/80 dark:bg-white/10" aria-hidden="true" />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={event.imageUrl}
                  alt={event.title}
                  onLoad={() => setImageState('loaded')}
                  onError={() => setImageState('error')}
                  className={`h-full w-full object-cover transition-all duration-700 ${interactive ? 'group-hover:scale-105' : ''} ${
                    imageState === 'loaded' ? 'opacity-100' : 'opacity-0'
                  } ${isEnded ? 'grayscale-30' : ''}`}
                />
              </>
            ) : (
              <div className={`flex h-full w-full flex-col items-center justify-center text-brand-500/60 transition-transform duration-500 dark:text-brand-300/50 ${interactive ? 'group-hover:scale-105' : ''}`}>
                <div
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{ backgroundImage: 'radial-gradient(rgba(47,160,132,0.18) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
                  aria-hidden="true"
                />
                <ImageIcon className="relative mb-2 h-10 w-10" strokeWidth={1.5} />
                <span className="relative text-[11px] font-semibold uppercase tracking-widest">No banner</span>
              </div>
            )}

            {/* Dark fade at the top so the chips are always readable */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-black/45 to-transparent" aria-hidden="true" />

            <div className="absolute left-3 top-3 flex items-center gap-2">
              <span className={CHIP}>
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[bucket]}`} />
                {getStatusLabel(event.status)}
              </span>
            </div>
            <div className="absolute right-3 top-3">
              <span className={CHIP}>
                <span className="relative flex h-1.5 w-1.5">
                  {phase === 'live' && (
                    <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${PHASE_DOT[phase]}`} />
                  )}
                  <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${PHASE_DOT[phase]}`} />
                </span>
                {getPhaseText(event, currentTime)}
              </span>
            </div>
          </div>

          {/* Body */}
          <div className="relative flex grow flex-col px-5 pb-5 pt-9">
            {/* Date badge that overlaps the banner */}
            <div className="absolute -top-7 left-5 flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-white shadow-lg shadow-brand-950/15 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
              <span className="text-[10px] font-bold uppercase leading-none tracking-wider text-brand-600 dark:text-brand-300">{month}</span>
              <span className="mt-0.5 text-xl font-bold leading-none text-gray-900 dark:text-white">{day}</span>
            </div>

            {event.categoryName && (
              <span className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                <Tag className="h-3 w-3" />
                <span className="max-w-40 truncate">{event.categoryName}</span>
              </span>
            )}

            <h3 className={`line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug tracking-tight text-gray-900 transition-colors dark:text-white ${interactive ? 'group-hover:text-brand-600 dark:group-hover:text-brand-300' : ''}`}>
              {event.title}
            </h3>

            <div className="mt-4 grid gap-2.5">
              <div className="flex min-w-0 items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  {time ? <Clock className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
                </span>
                <span className="truncate font-medium">{time ? `Starts at ${time}` : 'Time to be announced'}</span>
              </div>
              <div className="flex min-w-0 items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="truncate font-medium">{getLocationText(event)}</span>
              </div>
            </div>

            {interactive && (
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 opacity-80 transition-all group-hover:gap-2 group-hover:opacity-100 dark:text-brand-300">
                Manage event <ArrowUpRight className="h-4 w-4" />
              </span>
            )}
          </div>
        </CardBody>

        {/* Footer button (outside the Link, so clicking it never opens the details page) */}
        {interactive && (
        <div className="px-5 pb-5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setIsEditModalOpen(true);
            }}
            className="relative z-10 flex w-full items-center justify-center gap-2 rounded-2xl border border-brand-200 bg-brand-25 px-4 py-2.5 text-sm font-semibold text-brand-700 transition-all duration-300 hover:border-brand-500 hover:bg-brand-500 hover:text-white active:scale-[0.98] dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500 dark:hover:text-white"
          >
            <Pencil className="h-4 w-4" />
            Edit Event
          </button>
        </div>
        )}
      </article>

      {/* Only rendered while open (same as before) */}
      {isEditModalOpen && interactive && (
        <EditEventForm
          isOpen={isEditModalOpen}
          closeModal={() => setIsEditModalOpen(false)}
          event={event}
        />
      )}
    </>
  );
}


// The clickable part of the card. A team member sees the same card, but it is not a link.
function CardBody({ readOnly, eventId, title, children }: { readOnly: boolean; eventId: string; title: string; children: React.ReactNode }) {
  if (readOnly) return <div className="flex grow flex-col">{children}</div>;
  return (
    <Link href={`/events/${eventId}`} className="flex grow flex-col" aria-label={`Open ${title}`}>
      {children}
    </Link>
  );
}
