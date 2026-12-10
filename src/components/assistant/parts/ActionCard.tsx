'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, CircleCheck, ClipboardCheck, Loader2, ShieldAlert, TriangleAlert, X } from 'lucide-react';

import { AssistantActionItem, AssistantActionStatus } from '@/types/assistant.types';
import { getActionBlockReason, isElevatedDanger } from '@/utils/assistantActions';
import { ChatPalette, withAlpha } from '../../chatbot/chatTheme';

interface ActionCardProps {
  action: AssistantActionItem;
  palette: ChatPalette;
  onConfirm: () => void;
  onDismiss: () => void;
}

const STATUS_LABEL: Record<AssistantActionStatus, string> = {
  pending: 'Needs your approval',
  running: 'Applying',
  done: 'Completed',
  failed: 'Failed',
  dismissed: 'Cancelled',
  superseded: 'Replaced',
};

// One change that the assistant proposes. Nothing happens until the organizer presses Confirm.
export default function ActionCard({ action, palette, onConfirm, onDismiss }: ActionCardProps) {
  const reduceMotion = useReducedMotion();
  const [armed, setArmed] = useState(false); // second click for higher risk changes

  const { status } = action;
  const elevated = isElevatedDanger(action.danger);
  const blockReason = getActionBlockReason(action);
  const canAct = status === 'pending' || status === 'failed';

  // colors of this card follow its state
  const accent = status === 'failed' || (elevated && canAct) ? '#ef4444' : palette.primary;
  const muted = status === 'dismissed' || status === 'superseded';

  const handleConfirm = () => {
    if (blockReason) return;
    if (elevated && !armed) {
      setArmed(true);
      return;
    }
    setArmed(false);
    onConfirm();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: reduceMotion ? 1 : 0.97 }}
      animate={{ opacity: muted ? 0.7 : 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="ml-9 mt-2 max-w-[92%] overflow-hidden rounded-2xl border backdrop-blur-sm"
      style={{
        background: palette.botBubbleBg,
        borderColor: canAct ? withAlpha(accent, 0.45) : palette.botBubbleBorder,
        boxShadow: canAct ? `0 10px 28px -14px ${withAlpha(accent, 0.55)}` : 'none',
      }}
      role="group"
      aria-label={`Proposed change: ${action.title}`}
    >
      {/* thin accent line on top */}
      <div
        aria-hidden
        className="h-0.5 w-full"
        style={{ background: canAct ? `linear-gradient(90deg, ${accent}, ${withAlpha(accent, 0.15)})` : palette.botBubbleBorder }}
      />

      <div className="p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ color: accent }}
          >
            {elevated && canAct ? <ShieldAlert className="h-3.5 w-3.5" /> : <ClipboardCheck className="h-3.5 w-3.5" />}
            Proposed change
          </span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{
              background: status === 'failed' ? palette.errorBg : withAlpha(palette.primary, palette.isDark ? 0.16 : 0.12),
              color: status === 'failed' ? palette.errorText : palette.isDark ? '#a7e8d4' : '#1F6F5F',
            }}
          >
            {STATUS_LABEL[status]}
          </span>
        </div>

        <p className="mt-2 text-[14px] font-semibold leading-snug" style={{ color: palette.text }}>
          {action.title}
        </p>
        <p className="mt-1 text-[13px] leading-relaxed" style={{ color: palette.muted }}>
          {action.summary}
        </p>

        {canAct && elevated && (
          <p
            className="mt-2.5 flex items-start gap-1.5 rounded-xl border px-2.5 py-2 text-xs"
            style={{ background: palette.errorBg, borderColor: palette.errorBorder, color: palette.errorText }}
          >
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            This change may be hard to undo. Please read it carefully.
          </p>
        )}

        {blockReason && canAct && (
          <p className="mt-2.5 text-xs font-medium" style={{ color: palette.errorText }}>
            {blockReason}
          </p>
        )}

        {status === 'failed' && action.errorMessage && (
          <p
            className="mt-2.5 flex items-start gap-1.5 rounded-xl border px-2.5 py-2 text-xs"
            style={{ background: palette.errorBg, borderColor: palette.errorBorder, color: palette.errorText }}
          >
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="wrap-break-word">{action.errorMessage}</span>
          </p>
        )}

        {/* ── actions ── */}
        {canAct && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              onClick={handleConfirm}
              disabled={!!blockReason}
              whileHover={blockReason ? undefined : { scale: 1.03 }}
              whileTap={blockReason ? undefined : { scale: 0.96 }}
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
              style={{
                background: elevated ? 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' : palette.gradient,
                color: '#ffffff',
                boxShadow: `0 8px 20px -10px ${withAlpha(accent, 0.8)}`,
              }}
            >
              <Check className="h-3.5 w-3.5" />
              {status === 'failed' ? 'Try again' : armed ? 'Yes, confirm' : 'Confirm'}
            </motion.button>
            <button
              type="button"
              onClick={onDismiss}
              className="flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-80"
              style={{ borderColor: palette.inputBorder, color: palette.text, background: 'transparent' }}
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          </div>
        )}

        {status === 'running' && (
          <p className="mt-3 flex items-center gap-2 text-xs font-medium" style={{ color: palette.muted }} role="status">
            <Loader2 className="h-4 w-4 animate-spin" style={{ color: palette.primary }} />
            Applying the change…
          </p>
        )}

        {status === 'done' && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: palette.isDark ? '#a7e8d4' : '#1F6F5F' }}>
              <CircleCheck className="h-4 w-4" />
              The change was applied.
            </p>
            {action.resultLink && (
              <Link
                href={action.resultLink}
                className="flex items-center gap-1 text-xs font-semibold underline underline-offset-2"
                style={{ color: palette.primary }}
              >
                Open event
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}

        {status === 'dismissed' && (
          <p className="mt-2.5 text-xs" style={{ color: palette.muted }}>
            You cancelled this change. Nothing was saved.
          </p>
        )}
        {status === 'superseded' && (
          <p className="mt-2.5 text-xs" style={{ color: palette.muted }}>
            Not used. You sent a newer message, so nothing was saved.
          </p>
        )}
      </div>
    </motion.div>
  );
}
