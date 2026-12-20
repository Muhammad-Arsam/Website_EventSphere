'use client';

import { CalendarPlus, KeyRound, Loader2, Mail, Phone, Trash2 } from 'lucide-react';
import type { TeamMember } from '@/types/member.types';
import { formatJoinDate, getJoinedText, getRoleLabel, isRecentlyJoined } from '../teamHelpers';
import { CARD_BUTTON_BRAND, CARD_BUTTON_DANGER, NEW_CHIP, ROLE_CHIP } from '../teamTheme';
import InfoRow from './InfoRow';
import MemberAvatar from './MemberAvatar';
import type { BusyState } from './useTeamMembers';

interface Props {
  member: TeamMember;
  now: number;
  busy: BusyState | null; // the member that is being changed right now (if any)
  onReset: (member: TeamMember) => void;
  onDelete: (member: TeamMember) => void;
}

const ACTION_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

export default function MemberCard({ member, now, busy, onReset, onDelete }: Props) {
  const isThisBusy = busy?.memberId === member.memberId;
  const isResetting = isThisBusy && busy?.action === 'reset';
  const isDeleting = isThisBusy && busy?.action === 'delete';
  const recent = isRecentlyJoined(member.joinedAt, now);
  // The owner of the organization is listed too, but must never be reset or removed from here
  const isOwner = (member.role ?? '').toUpperCase() === 'OWNER';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-950/10 dark:border-gray-800 dark:bg-white/3 dark:hover:border-brand-500/30">
      {/* Soft banner with the role (and a "New" tag for the first week) */}
      <div className="relative h-20 bg-linear-to-br from-brand-100 via-brand-50 to-brand-25 dark:from-brand-900/70 dark:via-brand-950 dark:to-brand-900/40">
        <div
          className="absolute inset-0 opacity-60"
          style={{ backgroundImage: 'radial-gradient(rgba(16,185,129,0.18) 1px, transparent 1px)', backgroundSize: '16px 16px' }}
          aria-hidden="true"
        />
        <div className="absolute right-3 top-3 flex items-center gap-2">
          {recent && (
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${NEW_CHIP}`}>New</span>
          )}
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${ROLE_CHIP}`}>
            {getRoleLabel(member.role)}
          </span>
        </div>
      </div>

      <div className="flex grow flex-col px-5 pb-5">
        {/* The avatar overlaps the banner (relative + z-10 keeps it on top of the banner) */}
        <MemberAvatar
          name={member.name}
          username={member.username}
          seed={member.memberId}
          className="relative z-10 -mt-8 size-16 text-xl ring-4 ring-white dark:ring-gray-900"
        />

        <h3 className="mt-3 truncate text-lg font-bold leading-snug tracking-tight text-gray-900 dark:text-white" title={member.name}>
          {member.name}
        </h3>
        <p className="truncate text-sm text-gray-500 dark:text-gray-400" title={`@${member.username}`}>@{member.username}</p>

        <div className="mt-4 space-y-2.5">
          <InfoRow icon={Mail} text={member.email} />
          <InfoRow icon={Phone} text={member.phoneNo} />
          <InfoRow
            icon={CalendarPlus}
            text={`${getJoinedText(member.joinedAt, now)} · ${formatJoinDate(member.joinedAt)}`}
          />
        </div>

        {isOwner ? (
          <div className="mt-auto pt-5">
            <p className="rounded-2xl bg-brand-25 px-4 py-2.5 text-center text-xs font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/20">
              Organization owner
            </p>
          </div>
        ) : (
        <div className="mt-auto flex gap-2 pt-5">
          <button
            type="button"
            onClick={() => onReset(member)}
            disabled={busy !== null}
            className={`${ACTION_BUTTON} flex-1 ${CARD_BUTTON_BRAND}`}
          >
            {isResetting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Reset password
          </button>
          <button
            type="button"
            onClick={() => onDelete(member)}
            disabled={busy !== null}
            aria-label={`Remove ${member.name}`}
            title="Remove from team"
            className={`${ACTION_BUTTON} ${CARD_BUTTON_DANGER}`}
          >
            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            <span className="hidden sm:inline">Remove</span>
          </button>
        </div>
        )}
      </div>
    </article>
  );
}
