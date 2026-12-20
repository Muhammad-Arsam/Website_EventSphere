'use client';

import { useMemo, useState } from 'react';
import { AtSign, CircleCheck, Eye, EyeOff, Lock, MailCheck, TriangleAlert } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import type { CredentialsView } from '../teamTypes';
import CopyButton from './CopyButton';
import MemberAvatar from './MemberAvatar';

interface Props {
  credentials: CredentialsView;
  onClose: () => void;
}

const noop = () => {};

// Shows the login details of a member that was just added (or whose password was just reset).
// The temporary password is a secret: it stays only in this window's memory, is never saved
// or logged, and the window can only be closed with the "Done" button (not by a stray click or Esc).
export default function CredentialsModal({ credentials, onClose }: Props) {
  const { kind, data } = credentials;
  const { member, temporaryPassword, emailQueued } = data;
  const [revealed, setRevealed] = useState(false);

  const loginDetails = useMemo(
    () =>
      `EventSphere login\nUsername: ${member.username}\nTemporary password: ${temporaryPassword}\nSign in: ${window.location.origin}/signin`,
    [member.username, temporaryPassword]
  );

  return (
    <Modal isOpen onClose={noop} showCloseButton={false} className="m-4 max-w-[520px] p-6 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
          <CircleCheck className="h-7 w-7" />
        </span>
        <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          {kind === 'added' ? 'Team member added' : 'Password reset'}
        </h2>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          {kind === 'added'
            ? 'Share these login details with your new teammate.'
            : 'Share the new temporary password with your teammate.'}
        </p>
      </div>

      {/* Who */}
      <div className="mt-5 flex min-w-0 items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-white/5">
        <MemberAvatar name={member.name} username={member.username} seed={member.memberId} className="size-10 text-sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{member.name}</p>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{member.email}</p>
        </div>
      </div>

      {/* Was the email sent? */}
      {emailQueued ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-brand-25 px-4 py-3 text-sm text-brand-800 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-200 dark:ring-brand-500/20">
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>The login details are being emailed to {member.email}. You can also share them yourself.</span>
        </div>
      ) : (
        <div role="alert" className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>The email could not be sent. Please share these details with {member.name} yourself.</span>
        </div>
      )}

      {/* The details */}
      <dl className="mt-4 space-y-3">
        <div className="rounded-2xl border border-gray-200 p-3 dark:border-gray-800">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            <AtSign className="h-3.5 w-3.5" /> Username
          </dt>
          <dd className="mt-1.5 flex items-center justify-between gap-3">
            <span className="truncate font-mono text-sm font-semibold text-gray-900 dark:text-white">{member.username}</span>
            <CopyButton text={member.username} label="Copy username" compact />
          </dd>
        </div>

        <div className="rounded-2xl border border-brand-200 bg-brand-25/60 p-3 dark:border-brand-500/30 dark:bg-brand-500/5">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            <Lock className="h-3.5 w-3.5" /> Temporary password
          </dt>
          <dd className="mt-1.5 flex items-center justify-between gap-3">
            <span className="min-w-0 truncate font-mono text-base font-bold tracking-wider text-gray-900 dark:text-white">
              {revealed ? temporaryPassword : '•'.repeat(Math.min(Math.max(temporaryPassword.length, 8), 14))}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealed((v) => !v)}
                aria-label={revealed ? 'Hide password' : 'Show password'}
                title={revealed ? 'Hide password' : 'Show password'}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
              >
                {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <CopyButton text={temporaryPassword} label="Copy password" compact />
            </span>
          </dd>
        </div>
      </dl>

      <p className="mt-4 flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400">
        <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
        <span>This password is shown only once. If it gets lost, use &quot;Reset password&quot; to create a new one.</span>
      </p>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <CopyButton text={loginDetails} label="Copy login details" className="py-3" />
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center rounded-2xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 active:scale-[0.98]"
        >
          Done
        </button>
      </div>
    </Modal>
  );
}
