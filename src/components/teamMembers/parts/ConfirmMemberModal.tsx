'use client';

import { KeyRound, Loader2, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import type { TeamMember } from '@/types/member.types';
import type { ConfirmTarget } from '../teamTypes';
import MemberAvatar from './MemberAvatar';

interface Props {
  target: ConfirmTarget;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const COPY = {
  delete: {
    title: 'Remove team member?',
    text: (member: TeamMember) =>
      `${member.name} will be removed from your team and will lose access to your organization's workspace.`,
    confirm: 'Remove member',
    loading: 'Removing…',
    icon: Trash2,
    bubble: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    button: 'bg-rose-600 shadow-rose-600/25 hover:bg-rose-700',
  },
  reset: {
    title: 'Reset password?',
    text: (member: TeamMember) =>
      `A new temporary password will be created for ${member.name}. You will see it once, so you can share it with them.`,
    confirm: 'Reset password',
    loading: 'Resetting…',
    icon: KeyRound,
    bubble: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
    button: 'bg-brand-500 shadow-brand-500/25 hover:bg-brand-600',
  },
} as const;

// "Are you sure?" window for removing a member and for resetting a password
export default function ConfirmMemberModal({ target, loading, onConfirm, onClose }: Props) {
  const { member, action } = target;
  const copy = COPY[action];
  const Icon = copy.icon;

  // Do not close the window while the request is running
  const close = () => {
    if (!loading) onClose();
  };

  return (
    <Modal isOpen onClose={close} className="m-4 max-w-[460px] p-6 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <span className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${copy.bubble}`}>
          <Icon className="h-7 w-7" />
        </span>
        <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">{copy.title}</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{copy.text(member)}</p>

        <div className="mt-5 flex w-full min-w-0 items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-left dark:border-gray-800 dark:bg-white/5">
          <MemberAvatar name={member.name} username={member.username} seed={member.memberId} className="size-10 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{member.name}</p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">{member.email}</p>
          </div>
        </div>

        <div className="mt-6 flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={close}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/5 sm:min-w-32"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:min-w-40 ${copy.button}`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? copy.loading : copy.confirm}
          </button>
        </div>
      </div>
    </Modal>
  );
}
