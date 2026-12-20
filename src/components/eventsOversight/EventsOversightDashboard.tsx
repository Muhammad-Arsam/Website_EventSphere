'use client';

// The page frame: it loads the data (useEventsOversight) and connects the parts.
// Same idea as WorkspaceDashboard and DemandForecastDashboard: this file only wires things together.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { AlertCircle, Plus, SearchX } from 'lucide-react';
import EventCard from '@/components/events/EventCard';
import { useAppRole } from '@/context/AccessContext';
import { Reveal, StatusMessage } from './eventsShared';
import { filterEvents, getCounts, sortEvents, type SortKey, type StatusFilter } from './eventsHelpers';
import EventsHero from './parts/EventsHero';
import EventsKpis from './parts/EventsKpis';
import EventsSkeleton from './parts/EventsSkeleton';
import EventsToolbar from './parts/EventsToolbar';
import { useEventsOversight } from './parts/useEventsOversight';

const LINK_BUTTON =
  'mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600';

export default function EventsOversightDashboard() {
  const { events, organizationId, loading, refreshing, error, noOrganization, loadedAt, reload } = useEventsOversight();
  // A team member can only look at the events: no create button, no edit button, cards are not links
  const { isTeamMember: readOnly } = useAppRole();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [sort, setSort] = useState<SortKey>('upcoming');

  const counts = useMemo(() => getCounts(events, loadedAt), [events, loadedAt]);
  const visible = useMemo(
    () => sortEvents(filterEvents(events, query, status), sort, loadedAt),
    [events, query, status, sort, loadedAt],
  );

  const clearFilters = () => {
    setQuery('');
    setStatus('ALL');
  };

  if (loading) return <EventsSkeleton />;

  // No organization yet: send the user to create one
  if (noOrganization) {
    return (
      <StatusMessage
        variant="empty"
        title="No organization found"
        text={readOnly ? "We couldn't find an organization linked to your account. Please contact your organizer." : (error ?? '')}
      >
        {!readOnly && (
          <Link href="/create-organization" className={LINK_BUTTON}>
            <Plus className="h-4 w-4" /> Create organization
          </Link>
        )}
      </StatusMessage>
    );
  }

  // The first load failed
  if (error && events.length === 0) {
    return <StatusMessage variant="error" title="Could not load your events" text={error} onRetry={reload} />;
  }

  return (
    <div className="space-y-6 pb-20">
      <EventsHero counts={counts} organizationId={organizationId} refreshing={refreshing} onReload={reload} readOnly={readOnly} />

      {/* A refresh failed, but the old events stay visible */}
      {error && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl border border-error-200 bg-error-50 p-4 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={reload} className="font-semibold underline underline-offset-2">Try again</button>
        </div>
      )}

      {events.length === 0 ? (
        <StatusMessage
          variant="empty"
          title="No events found"
          text={readOnly ? 'No events have been created yet.' : "You haven't created any events yet. Start by creating a new event draft."}
        >
          {!readOnly && (
            <Link href="/events/create" className={LINK_BUTTON}>
              <Plus className="h-4 w-4" /> Create your first event
            </Link>
          )}
        </StatusMessage>
      ) : (
        <>
          <EventsKpis counts={counts} />

          <Reveal>
            <EventsToolbar
              query={query}
              onQuery={setQuery}
              status={status}
              onStatus={setStatus}
              sort={sort}
              onSort={setSort}
              counts={counts}
            />
          </Reveal>

          <p className="px-1 text-sm font-medium text-gray-700 dark:text-gray-400" aria-live="polite">
            Showing {visible.length} of {events.length} {events.length === 1 ? 'event' : 'events'}
          </p>

          {visible.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center rounded-3xl border border-dashed border-gray-300 bg-white/80 p-10 text-center shadow-sm dark:border-gray-700 dark:bg-white/3"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-300">
                <SearchX className="h-7 w-7" />
              </div>
              <p className="mb-1 font-semibold text-gray-900 dark:text-white">No matching events</p>
              <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">Try a different search word or status filter.</p>
              <button type="button" onClick={clearFilters} className={LINK_BUTTON}>Clear filters</button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {visible.map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                >
                  <EventCard event={event} now={loadedAt} readOnly={readOnly} />
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
