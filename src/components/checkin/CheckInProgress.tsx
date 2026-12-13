'use client';

import { motion } from 'framer-motion';
import type { EventAnalytics } from '@/types/analytics.types';

// One slim "door counter" instead of three big number cards:
// how many people are inside, as a progress bar.
export default function CheckInProgress({ stats }: { stats: EventAnalytics }) {
  const sold = stats.totalTicketsSold;
  const inside = stats.totalCheckedIn;
  const percent = sold > 0 ? Math.min(100, Math.round((inside / sold) * 100)) : 0;

  return (
    <div className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-white">Check-in progress</p>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Updates after every successful scan.</p>
        </div>
        <p className="text-right">
          <span className="text-3xl font-extrabold tabular-nums text-brand-700 dark:text-brand-300">{inside}</span>
          <span className="text-sm font-semibold text-gray-500 dark:text-gray-400"> / {sold}</span>
        </p>
      </div>

      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
        <motion.div
          className="h-full rounded-full bg-linear-to-r from-brand-700 to-brand-400"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          {percent}% checked in
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 ring-1 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          {stats.totalPendingEntry} pending entry
        </span>
      </div>
    </div>
  );
}
