// Small helper functions for the Events Oversight page (no React here, so they are easy to test).
// The page never breaks on unknown values: an unknown status or a bad date shows a neutral label.

import type { EventResponse } from '@/types/event.types';
import { prettify } from '@/components/forecast/forecastHelpers';

export type StatusFilter = 'ALL' | 'PUBLISHED' | 'DRAFT';
export type SortKey = 'upcoming' | 'earliest' | 'latest' | 'title';
export type StatusBucket = 'PUBLISHED' | 'DRAFT' | 'OTHER';
export type EventPhase = 'upcoming' | 'live' | 'ended' | 'unknown';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming first' },
  { value: 'earliest', label: 'Date: earliest first' },
  { value: 'latest', label: 'Date: latest first' },
  { value: 'title', label: 'Title: A to Z' },
];

const DAY_MS = 24 * 60 * 60 * 1000;

const toTime = (value?: string): number | null => {
  if (!value) return null;
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : null;
};

export const getStatusBucket = (status?: string): StatusBucket => {
  const s = (status || '').toUpperCase();
  if (s === 'PUBLISHED') return 'PUBLISHED';
  if (s === 'DRAFT') return 'DRAFT';
  return 'OTHER';
};

export const getStatusLabel = (status?: string): string => prettify(status) || 'Unknown';

// upcoming = not started yet, live = started and not finished, ended = finished
export const getPhase = (event: EventResponse, now: number): EventPhase => {
  const start = toTime(event.startDateTime);
  if (start === null) return 'unknown';
  const finish = toTime(event.endDateTime) ?? start;
  if (now < start) return 'upcoming';
  if (now > finish) return 'ended';
  return 'live';
};

const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

// "Today", "Tomorrow", "In 5 days", "Happening now", "Ended 3 days ago"
export const getPhaseText = (event: EventResponse, now: number): string => {
  const phase = getPhase(event, now);
  const start = toTime(event.startDateTime);
  if (phase === 'unknown' || start === null) return 'Date to be announced';
  if (phase === 'live') return 'Happening now';

  if (phase === 'upcoming') {
    const days = Math.round((startOfDay(start) - startOfDay(now)) / DAY_MS);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  }

  const finish = toTime(event.endDateTime) ?? start;
  const ago = Math.round((startOfDay(now) - startOfDay(finish)) / DAY_MS);
  if (ago <= 0) return 'Ended today';
  if (ago === 1) return 'Ended yesterday';
  return `Ended ${ago} days ago`;
};

export const formatShortDate = (value?: string): string => {
  const t = toTime(value);
  return t === null ? '—' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatTime = (value?: string): string => {
  const t = toTime(value);
  return t === null ? '' : new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

export const getMonthDay = (value?: string): { month: string; day: string } => {
  const t = toTime(value);
  if (t === null) return { month: '—', day: '—' };
  const d = new Date(t);
  return { month: d.toLocaleDateString('en-US', { month: 'short' }), day: String(d.getDate()) };
};

export const getLocationText = (event: EventResponse): string => {
  const place = event.venue || '';
  const city = event.city || '';
  if (place && city && !place.toLowerCase().includes(city.toLowerCase())) return `${place}, ${city}`;
  return place || city || 'Location TBA';
};

/* ───────────── Numbers for the KPI cards ───────────── */

export interface EventCounts {
  total: number;
  published: number;
  drafts: number;
  upcoming: number; // published events that have not finished yet
  nextEvent: EventResponse | null; // the closest published event that has not started yet
}

export const getCounts = (events: EventResponse[], now: number): EventCounts => {
  let published = 0;
  let drafts = 0;
  let upcoming = 0;
  let nextEvent: EventResponse | null = null;
  let nextStart = Infinity;

  for (const event of events) {
    const bucket = getStatusBucket(event.status);
    if (bucket === 'PUBLISHED') published += 1;
    if (bucket === 'DRAFT') drafts += 1;

    if (bucket === 'PUBLISHED') {
      const phase = getPhase(event, now);
      if (phase === 'upcoming' || phase === 'live') upcoming += 1;
      const start = toTime(event.startDateTime);
      if (phase === 'upcoming' && start !== null && start < nextStart) {
        nextStart = start;
        nextEvent = event;
      }
    }
  }

  return { total: events.length, published, drafts, upcoming, nextEvent };
};

/* ───────────── Search, filter and sort ───────────── */

export const filterEvents = (events: EventResponse[], query: string, status: StatusFilter): EventResponse[] => {
  const q = query.trim().toLowerCase();
  return events.filter((event) => {
    if (status !== 'ALL' && getStatusBucket(event.status) !== status) return false;
    if (!q) return true;
    const text = [event.title, event.venue, event.city, event.categoryName].filter(Boolean).join(' ').toLowerCase();
    return text.includes(q);
  });
};

export const sortEvents = (events: EventResponse[], sort: SortKey, now: number): EventResponse[] => {
  const start = (e: EventResponse) => toTime(e.startDateTime);
  const list = [...events];

  switch (sort) {
    case 'earliest':
      return list.sort((a, b) => (start(a) ?? Infinity) - (start(b) ?? Infinity));
    case 'latest':
      return list.sort((a, b) => (start(b) ?? -Infinity) - (start(a) ?? -Infinity));
    case 'title':
      return list.sort((a, b) => a.title.localeCompare(b.title));
    case 'upcoming':
    default: {
      // 1) events that are coming or live, soonest first  2) finished events, most recent first  3) no date
      const rank = (e: EventResponse) => {
        const phase = getPhase(e, now);
        return phase === 'upcoming' || phase === 'live' ? 0 : phase === 'ended' ? 1 : 2;
      };
      return list.sort((a, b) => {
        const ra = rank(a);
        const rb = rank(b);
        if (ra !== rb) return ra - rb;
        if (ra === 0) return (start(a) ?? 0) - (start(b) ?? 0);
        return (start(b) ?? 0) - (start(a) ?? 0);
      });
    }
  }
};
