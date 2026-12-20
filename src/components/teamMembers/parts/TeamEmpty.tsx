'use client';

import { motion } from 'framer-motion';
import { UserRoundPlus, UsersRound } from 'lucide-react';

// Shown when the organization has no team members yet
export default function TeamEmpty({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center rounded-3xl border border-dashed border-gray-300 bg-white/80 p-10 text-center shadow-sm dark:border-gray-700 dark:bg-white/3 sm:p-14"
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-brand-100 to-brand-50 text-brand-600 shadow-inner dark:from-brand-500/20 dark:to-brand-500/10 dark:text-brand-300">
        <UsersRound className="h-8 w-8" />
      </div>
      <p className="mb-1 text-lg font-semibold text-gray-900 dark:text-white">No team members yet</p>
      <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">
        Add the people who help you run your events. Each one gets a login and a temporary password to start with.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 active:scale-[0.98]"
      >
        <UserRoundPlus className="h-4 w-4" /> Add your first team member
      </button>
    </motion.div>
  );
}
