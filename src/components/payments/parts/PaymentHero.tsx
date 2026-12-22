'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { CreditCard, RefreshCw } from 'lucide-react';
import { HERO_CHIP, STATUS_DOT } from '../paymentTheme';

interface Props {
  configured: boolean;
  refreshing: boolean;
  onReload: () => void;
}

// Same hero as Dashboard, Events Oversight, Demand Forecast and Team Members.
export default function PaymentHero({ configured, refreshing, onReload }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative rounded-3xl bg-linear-to-br from-brand-950 via-brand-800 to-brand-900 p-6 text-white shadow-xl sm:p-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-70"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        />
        <motion.div
          className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-300/30 blur-3xl"
          animate={reduceMotion ? undefined : { y: [0, 18, 0], x: [0, -12, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl"
          animate={reduceMotion ? undefined : { y: [0, -16, 0], x: [0, 14, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute -right-10 top-1/2 hidden size-72 -translate-y-1/2 rounded-full border-2 border-white/10 md:block" />
        <div className="absolute -right-2 top-1/2 hidden size-52 -translate-y-1/2 rounded-full border-2 border-white/10 md:block" />
      </div>

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={HERO_CHIP}>
              <CreditCard className="h-3.5 w-3.5" /> Safepay
            </span>
            <span className={HERO_CHIP}>
              <span className={`h-2 w-2 rounded-full ${configured ? STATUS_DOT.ok : STATUS_DOT.warn}`} />
              {configured ? 'Connected' : 'Not connected'}
            </span>
            <span className="text-sm font-medium text-white/70">Organizer workspace</span>
          </div>

          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight lg:text-4xl">Payment Settings</h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            Connect your own Safepay account. Buyers pay on Safepay&apos;s secure page, and the money goes to your account.
          </p>
        </div>

        <button
          type="button"
          onClick={onReload}
          disabled={refreshing}
          aria-label="Refresh payment settings"
          title="Refresh payment settings"
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center self-end rounded-2xl border border-brand-300/30 bg-brand-400/15 text-brand-100 backdrop-blur-xl transition hover:bg-brand-400/25 disabled:opacity-50 lg:self-auto"
        >
          <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
}
