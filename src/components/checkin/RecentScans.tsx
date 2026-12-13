'use client';

import { CheckCircle2, History, XCircle } from 'lucide-react';
import type { HistoryItem } from './checkinTypes';

// The last 10 scans of this session.
export default function RecentScans({ history }: { history: HistoryItem[] }) {
  return (
    <div className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-white/3">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
          <History className="h-4 w-4 text-brand-500" />
          Recent scans (this session)
        </p>
        {history.length > 0 && (
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
            {history.length}
          </span>
        )}
      </div>

      {history.length === 0 ? (
        <p className="rounded-2xl bg-brand-25 px-4 py-6 text-center text-sm text-gray-500 dark:bg-white/5 dark:text-gray-400">No scans yet.</p>
      ) : (
        <ul className="space-y-2">
          {history.map((item) => (
            <li
              key={item.id}
              className={`flex items-start gap-3 rounded-2xl px-3 py-2.5 text-sm ring-1 ${
                item.ok
                  ? 'bg-brand-25 ring-brand-100 dark:bg-brand-500/10 dark:ring-brand-500/20'
                  : 'bg-red-50/70 ring-red-100 dark:bg-red-500/10 dark:ring-red-500/20'
              }`}
            >
              {item.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              )}
              <span className="min-w-0 flex-1 wrap-break-word font-medium text-gray-700 dark:text-gray-200">{item.label}</span>
              <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">{item.time}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
