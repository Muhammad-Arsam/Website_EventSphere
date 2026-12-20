'use client';

import { motion } from 'framer-motion';
import { LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { authService } from '@/api/authService';

interface Props {
  message: string | null;
  onRetry: () => void;
}

// Shown when the dashboard could not check who the user is. The sidebar and header stay usable.
// Nothing is shown instead of guessing, because a wrong guess would show the wrong pages.
export default function AccessError({ message, onRetry }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      role="alert"
      className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-dashed border-gray-300 bg-white/80 p-10 text-center shadow-sm dark:border-gray-700 dark:bg-white/3"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-error-50 text-error-500 dark:bg-error-500/15 dark:text-error-400">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <p className="mb-1 font-semibold text-gray-900 dark:text-white">We couldn&apos;t check your access</p>
      <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">
        {message || 'Something went wrong while loading your workspace.'}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
        <button
          type="button"
          onClick={() => void authService.logout()}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/5"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </motion.div>
  );
}
