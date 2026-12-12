'use client';

import { motion } from 'framer-motion';
import { ChevronsUpDown, Search, X } from 'lucide-react';
import { SORT_OPTIONS, type EventCounts, type SortKey, type StatusFilter } from '../eventsHelpers';

interface Props {
  query: string;
  onQuery: (value: string) => void;
  status: StatusFilter;
  onStatus: (value: StatusFilter) => void;
  sort: SortKey;
  onSort: (value: SortKey) => void;
  counts: EventCounts;
}

export default function EventsToolbar({ query, onQuery, status, onStatus, sort, onSort, counts }: Props) {
  const tabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'ALL', label: 'All', count: counts.total },
    { value: 'PUBLISHED', label: 'Published', count: counts.published },
    { value: 'DRAFT', label: 'Drafts', count: counts.drafts },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-white/50 bg-white/70 p-3 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 lg:flex-row lg:items-center">
      {/* Search */}
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by title, venue, city or category"
          aria-label="Search events"
          className="h-11 w-full rounded-2xl border border-gray-200 bg-white pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Status tabs */}
      <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto rounded-2xl bg-gray-100/80 p-1 dark:bg-white/5">
        {tabs.map((tab) => {
          const active = status === tab.value;
          return (
            <button
              key={tab.value}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onStatus(tab.value)}
              className={`relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                active ? 'text-white' : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="events-status-pill"
                  className="absolute inset-0 rounded-xl bg-linear-to-br from-brand-700 to-brand-500 shadow-md shadow-brand-950/20"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">{tab.label}</span>
              <span
                className={`relative rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                  active ? 'bg-white/20 text-white' : 'bg-white text-gray-600 dark:bg-white/10 dark:text-gray-300'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sort */}
      <div className="relative">
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value as SortKey)}
          aria-label="Sort events"
          className="h-11 w-full appearance-none rounded-2xl border border-gray-200 bg-white pl-4 pr-10 text-sm font-medium text-gray-700 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 lg:w-52"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronsUpDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      </div>
    </div>
  );
}
