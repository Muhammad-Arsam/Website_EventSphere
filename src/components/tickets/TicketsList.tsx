'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronsUpDown, Clock, Percent, Plus, Search, Ticket, UserCheck, X } from 'lucide-react';
import { eventService } from '@/api/eventService';
import { usePublishedEventsSync } from '@/hooks/usePublishedEventsSync';
import { EventResponse, AttendeeTicket } from '@/types/event.types';
import KpiCard from '@/components/ecommerce/parts/KpiCard';
import { StatusMessage } from '@/components/ecommerce/dashboardShared';
import TicketCard from './TicketCard';
import TicketsHero from './TicketsHero';
import TicketsSkeleton, { TicketsBodySkeleton } from './TicketsSkeleton';
import {
  PAGE_SIZE, SORT_OPTIONS,
  filterTickets, getTicketCounts, getTiers, sortTickets,
  type SortKey, type StatusFilter,
} from './ticketsHelpers';

export default function TicketsList() {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [tickets, setTickets] = useState<AttendeeTicket[]>([]);
  const [isEventsLoading, setIsEventsLoading] = useState(true);
  const [isTicketsLoading, setIsTicketsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [tier, setTier] = useState('ALL');
  const [sort, setSort] = useState<SortKey>('default');
  const [limit, setLimit] = useState(PAGE_SIZE);

  // Only the newest request may change the screen
  const requestId = useRef(0);

  // Fetch only published events (same logic as before)
  const fetchEvents = useCallback(async () => {
    const orgId = localStorage.getItem('orgId');
    if (!orgId) {
      setEventsError('Organization not found. Please log in again.');
      setIsEventsLoading(false);
      return;
    }

    try {
      setIsEventsLoading(true);
      setEventsError(null);
      const data = await eventService.getOrgEvents(orgId);
      const published = data.filter(e => e.status === 'PUBLISHED');
      setEvents(published);
      if (published.length > 0) {
        setSelectedEventId(published[0].id);
      }
    } catch (err) {
      setEventsError(err instanceof Error && err.message ? err.message : 'Failed to load events.');
    } finally {
      setIsEventsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // The assistant (or something else) changed data: refresh the event list quietly
  usePublishedEventsSync({ setEvents, setSelectedEventId });

  // Load the tickets of the selected event. keepOld = true for the refresh button:
  // the cards stay on screen and only the refresh icon spins.
  const loadTickets = useCallback(async (keepOld: boolean) => {
    if (!selectedEventId) return;
    const id = ++requestId.current;
    if (keepOld) {
      setIsRefreshing(true);
    } else {
      setIsTicketsLoading(true);
      setTickets([]);
    }
    setTicketsError(null);
    try {
      const data = await eventService.getAllTickets(selectedEventId);
      if (id !== requestId.current) return;
      setTickets(data);
    } catch (err) {
      if (id !== requestId.current) return;
      setTicketsError(err instanceof Error && err.message ? err.message : 'Failed to load tickets.');
    } finally {
      if (id === requestId.current) {
        setIsTicketsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [selectedEventId]);

  // Fetch tickets when the selected event changes
  useEffect(() => {
    loadTickets(false);
    return () => {
      requestId.current += 1; // ignore a response that arrives after the page was closed
    };
  }, [loadTickets]);

  const selectedEvent = events.find(e => e.id === selectedEventId);

  const counts = useMemo(() => getTicketCounts(tickets), [tickets]);
  const tiers = useMemo(() => getTiers(tickets), [tickets]);
  // If the chosen tier is not in this event's list (another event was picked), show all tiers
  const activeTier = tiers.some((t) => t.name === tier) ? tier : 'ALL';

  const filtered = useMemo(
    () => sortTickets(filterTickets(tickets, search, status, activeTier), sort),
    [tickets, search, status, activeTier, sort],
  );
  const visible = filtered.slice(0, limit);

  // Changing a filter always starts again from the first page
  const changeSearch = (v: string) => { setSearch(v); setLimit(PAGE_SIZE); };
  const changeStatus = (v: StatusFilter) => { setStatus(v); setLimit(PAGE_SIZE); };
  const changeTier = (v: string) => { setTier(v); setLimit(PAGE_SIZE); };
  const changeSort = (v: SortKey) => { setSort(v); setLimit(PAGE_SIZE); };
  const clearFilters = () => { setSearch(''); setStatus('ALL'); setTier('ALL'); setLimit(PAGE_SIZE); };

  if (isEventsLoading) return <TicketsSkeleton />;

  if (eventsError) {
    return <StatusMessage variant="error" title="Could not load tickets" text={eventsError} onRetry={fetchEvents} />;
  }

  if (events.length === 0) {
    return (
      <StatusMessage
        variant="empty"
        title="No Published Events"
        text="Publish an event to see tickets sold."
      >
        <Link
          href="/events"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          <Plus className="h-4 w-4" /> Go to Events
        </Link>
      </StatusMessage>
    );
  }

  const tabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'ALL', label: 'All', count: counts.total },
    { value: 'CHECKED_IN', label: 'Checked In', count: counts.checkedIn },
    { value: 'PENDING', label: 'Pending', count: counts.pending },
  ];

  return (
    <div className="space-y-6">
      <TicketsHero
        events={events}
        selectedEvent={selectedEvent}
        selectedEventId={selectedEventId}
        onSelect={setSelectedEventId}
        loading={isTicketsLoading || isRefreshing}
        onReload={() => loadTickets(true)}
      />

      {isTicketsLoading ? (
        <TicketsBodySkeleton />
      ) : ticketsError && tickets.length === 0 ? (
        <StatusMessage variant="error" title="Failed to load tickets" text={ticketsError} onRetry={() => loadTickets(false)} />
      ) : tickets.length === 0 ? (
        <StatusMessage
          variant="empty"
          title="No tickets sold yet"
          text="No tickets sold yet for this event. Tickets will appear here once attendees start buying."
        />
      ) : (
        <>
          {/* Summary cards (same cards as the dashboard) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard index={0} label="Total Tickets" caption="Issued for this event" icon={Ticket} value={counts.total} />
            <KpiCard index={1} label="Checked In" caption="Already at the venue" icon={UserCheck} value={counts.checkedIn} />
            <KpiCard index={2} label="Pending" caption="Not checked in yet" icon={Clock} value={counts.pending} />
            <KpiCard
              index={3}
              label="Check-in Rate"
              caption="Checked in of all tickets"
              icon={Percent}
              value={counts.rate}
              format={(n) => `${Math.round(n)}%`}
            />
          </div>

          {/* Refresh failed, but the old tickets stay visible */}
          {ticketsError && (
            <div role="alert" className="flex items-center gap-3 rounded-2xl border border-error-200 bg-error-50 p-4 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
              <span className="flex-1">{ticketsError}</span>
              <button type="button" onClick={() => loadTickets(true)} className="font-semibold underline underline-offset-2">Try again</button>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-col gap-3 rounded-3xl border border-white/50 bg-white/70 p-3 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 lg:flex-row lg:flex-wrap lg:items-center">
            <div className="relative min-w-0 flex-1 lg:min-w-[320px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder="Search by name, email, phone or CNIC"
                aria-label="Search tickets"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => changeSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div role="tablist" aria-label="Filter by check-in status" className="flex gap-1 overflow-x-auto rounded-2xl bg-gray-100/80 p-1 dark:bg-white/5">
              {tabs.map((t) => {
                const active = status === t.value;
                return (
                  <button
                    key={t.value}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => changeStatus(t.value)}
                    className={`relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${active ? 'text-white' : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="tickets-status-pill"
                        className="absolute inset-0 rounded-xl bg-linear-to-br from-brand-700 to-brand-500 shadow-md shadow-brand-950/20"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative">{t.label}</span>
                    <span className={`relative rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${active ? 'bg-white/20 text-white' : 'bg-white text-gray-600 dark:bg-white/10 dark:text-gray-300'}`}>
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tier filter (only when the event has more than one tier) */}
            {tiers.length > 1 && (
              <div className="relative">
                <select
                  value={activeTier}
                  onChange={(e) => changeTier(e.target.value)}
                  aria-label="Filter by ticket tier"
                  className="h-11 w-full appearance-none rounded-2xl border border-gray-200 bg-white pl-4 pr-10 text-sm font-medium text-gray-700 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 lg:w-44"
                >
                  <option value="ALL">All tiers</option>
                  {tiers.map((t) => <option key={t.name} value={t.name}>{t.name} ({t.count})</option>)}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div>
            )}

            <div className="relative">
              <select
                value={sort}
                onChange={(e) => changeSort(e.target.value as SortKey)}
                aria-label="Sort tickets"
                className="h-11 w-full appearance-none rounded-2xl border border-gray-200 bg-white pl-4 pr-10 text-sm font-medium text-gray-700 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 lg:w-48"
              >
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronsUpDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          <p className="px-1 text-sm font-medium text-gray-700 dark:text-gray-400" aria-live="polite">
            Showing {visible.length} of {filtered.length}{filtered.length !== tickets.length ? ` (${tickets.length} total)` : ''} {filtered.length === 1 ? 'ticket' : 'tickets'}
          </p>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-gray-300 bg-white/80 p-10 text-center shadow-sm dark:border-gray-700 dark:bg-white/3">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-300">
                <Search className="h-7 w-7" />
              </div>
              <p className="mb-1 font-semibold text-gray-900 dark:text-white">No matching tickets</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Try a different search word or filter.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {visible.map((ticket, i) => (
                  <motion.div
                    key={ticket.ticketId}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <TicketCard ticket={ticket} />
                  </motion.div>
                ))}
              </div>

              {filtered.length > visible.length && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setLimit((l) => l + PAGE_SIZE)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-25 px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500 dark:hover:text-white"
                  >
                    Show more <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
