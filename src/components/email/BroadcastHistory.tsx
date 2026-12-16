'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, History, Megaphone, Users } from 'lucide-react';
import type { BroadcastRecord } from '@/types/email.types';
import { HistorySkeleton } from './EmailSkeleton';

interface Props {
  broadcasts: BroadcastRecord[];
  loading: boolean;
}

const PAGE_SIZE = 10;

const formatSentAt = (value: string): string => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}`;
};

export default function BroadcastHistory({ broadcasts, loading }: Props) {
  // Only one announcement is opened (full text) at a time
  const [openId, setOpenId] = useState<string | null>(null);
  // Show 10 at a time, "Show more" adds 10 more
  const [limit, setLimit] = useState(PAGE_SIZE);
  const visible = broadcasts.slice(0, limit);
  const remaining = broadcasts.length - visible.length;
  const showSkeleton = loading && broadcasts.length === 0;

  return (
    <div className="rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-5 sm:p-6 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">Announcement History</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Everything sent for this event.</p>
          </div>
        </div>
        {broadcasts.length > 0 && (
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
            {broadcasts.length}
          </span>
        )}
      </div>

      <div className="p-5 sm:p-6">
        {showSkeleton ? (
          <HistorySkeleton />
        ) : broadcasts.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-brand-200 bg-brand-25/60 px-4 py-10 text-center dark:border-brand-500/30 dark:bg-white/3">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-300">
              <Megaphone className="h-6 w-6" />
            </span>
            <p className="font-semibold text-gray-700 dark:text-gray-200">No emails sent yet.</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Your sent announcements will appear here.</p>
          </div>
        ) : (
          <ul className={`space-y-3 transition-opacity ${loading ? 'opacity-60' : ''}`}>
            {visible.map((broadcast, i) => {
              const isOpen = openId === broadcast.id;
              const isLong = (broadcast.messageBody || '').length > 110;
              return (
                <motion.li
                  key={broadcast.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(i % PAGE_SIZE, 6) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-gray-100 p-4 transition-colors hover:border-brand-200 hover:bg-brand-25/50 dark:border-gray-800 dark:hover:border-brand-500/30 dark:hover:bg-white/3"
                >
                  <div className="flex gap-3">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand-100 to-brand-50 text-brand-600 ring-1 ring-brand-100 dark:from-brand-500/25 dark:to-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30">
                      <Megaphone className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-snug text-gray-900 dark:text-white">{broadcast.subject}</p>
                      <p className={`mt-1 whitespace-pre-line text-sm text-gray-600 dark:text-gray-400 ${isOpen ? '' : 'line-clamp-2'}`}>
                        {broadcast.messageBody}
                      </p>
                      {isLong && (
                        <button
                          type="button"
                          onClick={() => setOpenId(isOpen ? null : broadcast.id)}
                          aria-expanded={isOpen}
                          className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-300"
                        >
                          {isOpen ? 'Show less' : 'Read full message'}
                          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                          <Users className="h-3 w-3" />
                          Sent to {broadcast.recipientCount} {broadcast.recipientCount === 1 ? 'recipient' : 'recipients'}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400">{formatSentAt(broadcast.sentAt)}</span>
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        )}

        {!showSkeleton && remaining > 0 && (
          <div className="mt-5 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setLimit((l) => l + PAGE_SIZE)}
              className="inline-flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-25 px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white active:scale-[0.98] dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500 dark:hover:text-white"
            >
              Show more ({Math.min(PAGE_SIZE, remaining)} more) <ChevronDown className="h-4 w-4" />
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Showing {visible.length} of {broadcasts.length}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
