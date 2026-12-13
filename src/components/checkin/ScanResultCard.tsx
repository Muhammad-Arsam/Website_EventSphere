'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Loader2, ScanLine, XCircle } from 'lucide-react';
import type { ScanResult } from './checkinTypes';

interface Props {
  result: ScanResult | null;
  isProcessing: boolean;
  hint: string | null; // extra line for 401 / 403 errors
  onNext: () => void;
}

const PANEL = 'rounded-3xl border shadow-sm';

// The big card that shows what happened to the last scan.
export default function ScanResultCard({ result, isProcessing, hint, onNext }: Props) {
  const reduceMotion = useReducedMotion();
  const spring = reduceMotion ? { duration: 0 } : { type: 'spring' as const, stiffness: 320, damping: 22 };

  return (
    <div aria-live="polite" className="min-h-[220px]">
      <AnimatePresence mode="wait" initial={false}>
        {isProcessing && !result && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`${PANEL} flex min-h-[220px] flex-col items-center justify-center border-gray-200/80 bg-white p-6 text-center dark:border-gray-800 dark:bg-white/3`}
          >
            <Loader2 className="h-9 w-9 animate-spin text-brand-500" />
            <p className="mt-3 text-sm font-medium text-gray-600 dark:text-gray-400">Checking ticket...</p>
          </motion.div>
        )}

        {!isProcessing && !result && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-white/80 p-6 text-center dark:border-brand-500/30 dark:bg-white/3"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-300">
              <ScanLine className="h-7 w-7" />
            </span>
            <p className="mt-3 text-sm font-medium text-gray-600 dark:text-gray-400">The result of the next scan will appear here.</p>
          </motion.div>
        )}

        {result?.kind === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand-700 via-brand-600 to-brand-500 p-6 text-white shadow-lg shadow-brand-950/20"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
              aria-hidden="true"
            />
            <div className="relative flex items-center gap-4">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={spring}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30"
              >
                <CheckCircle2 className="h-8 w-8" />
              </motion.span>
              <div>
                <p className="text-xl font-bold">Checked in</p>
                <p className="text-sm text-white/80">Ticket accepted.</p>
              </div>
            </div>

            <dl className="relative mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-white/12 p-3 ring-1 ring-white/15">
                <dt className="text-xs text-white/70">Attendee</dt>
                <dd className="mt-0.5 truncate font-semibold">{result.data.assignedName}</dd>
              </div>
              <div className="rounded-2xl bg-white/12 p-3 ring-1 ring-white/15">
                <dt className="text-xs text-white/70">Ticket type</dt>
                <dd className="mt-0.5 truncate font-semibold">{result.data.tierName}</dd>
              </div>
              <div className="rounded-2xl bg-white/12 p-3 ring-1 ring-white/15">
                <dt className="text-xs text-white/70">Check-in time</dt>
                <dd className="mt-0.5 font-semibold">{new Date(result.data.checkInTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}</dd>
              </div>
              {typeof result.data.distanceMeters === 'number' && (
                <div className="rounded-2xl bg-white/12 p-3 ring-1 ring-white/15">
                  <dt className="text-xs text-white/70">Distance from venue</dt>
                  <dd className="mt-0.5 font-semibold">{Math.round(result.data.distanceMeters)} m</dd>
                </div>
              )}
            </dl>

            <button
              onClick={onNext}
              className="relative mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-bold text-brand-800 transition hover:bg-brand-50 active:scale-[0.98]"
            >
              Scan next
            </button>
          </motion.div>
        )}

        {result?.kind === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="rounded-3xl border border-red-200 bg-red-50 p-6 shadow-sm dark:border-red-500/30 dark:bg-red-500/10"
          >
            <div className="flex items-start gap-4">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={spring}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400"
              >
                <XCircle className="h-8 w-8" />
              </motion.span>
              <div className="min-w-0">
                <p className="text-xl font-bold text-red-800 dark:text-red-300">Check-in failed</p>
                <p className="mt-1 text-sm text-red-700 dark:text-red-300/90">{result.message}</p>
                {hint && <p className="mt-2 text-xs text-red-600/80 dark:text-red-300/70">{hint}</p>}
              </div>
            </div>
            <button
              onClick={onNext}
              className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 active:scale-[0.98]"
            >
              Scan next
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
