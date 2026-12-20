'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { RefreshCw, UserRoundPlus, UsersRound } from 'lucide-react';
import { getJoinedText, type TeamCounts } from '../teamHelpers';
import { HERO_CHIP } from '../teamTheme';

interface Props {
  counts: TeamCounts;
  now: number;
  canAdd: boolean; // false when the account has no organization
  refreshing: boolean;
  onAdd: () => void;
  onReload: () => void;
}

// Same hero as Dashboard, Events Oversight, Demand Forecast and My Organization.
export default function TeamHero({ counts, now, canAdd, refreshing, onAdd, onReload }: Props) {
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
              <UsersRound className="h-3.5 w-3.5" />
              {counts.total} {counts.total === 1 ? 'member' : 'members'}
            </span>
            <span className="text-sm font-medium text-white/70">Organizer workspace</span>
          </div>

          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight lg:text-4xl">Team Members</h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            Add the people who help you run your events. They get their own login and a limited workspace.
          </p>

          {counts.latest && (
            <div className="mt-5 flex flex-wrap gap-2">
              <span className={HERO_CHIP}>
                <UserRoundPlus className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Newest: {counts.latest.name}</span>
                <span className="shrink-0 text-white/65">{getJoinedText(counts.latest.joinedAt, now).replace('Joined ', '')}</span>
              </span>
            </div>
          )}
        </div>

        <div className="flex w-full items-center gap-2 lg:w-auto">
          {canAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-300 px-6 text-sm font-bold text-brand-950 shadow-lg shadow-brand-950/30 transition hover:bg-brand-200 active:scale-[0.98] lg:flex-none"
            >
              <UserRoundPlus className="h-4 w-4" /> Add Team Member
            </button>
          )}
          <button
            type="button"
            onClick={onReload}
            disabled={refreshing}
            aria-label="Refresh team members"
            title="Refresh team members"
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border border-brand-300/30 bg-brand-400/15 text-brand-100 backdrop-blur-xl transition hover:bg-brand-400/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
