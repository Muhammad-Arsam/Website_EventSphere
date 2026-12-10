'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, WandSparkles } from 'lucide-react';

import { ChatPalette, withAlpha } from '../../chatbot/chatTheme';
import { ASSISTANT_SUGGESTIONS } from './assistantConstants';

interface AssistantWelcomeProps {
  palette: ChatPalette;
  onPick: (message: string) => void; // a suggestion was pressed
}

// First screen of the organizer assistant (shown while the chat is empty).
export default function AssistantWelcome({ palette, onPick }: AssistantWelcomeProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div exit={{ opacity: 0, y: -10, height: 0, marginBottom: 0 }} transition={{ duration: 0.25 }} className="pb-1 pt-2">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
          className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: palette.gradient, color: palette.onGradient, boxShadow: `0 14px 34px -10px ${palette.glow}` }}
        >
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <WandSparkles className="h-7 w-7" />
          </motion.div>
        </motion.div>

        <motion.h3
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg font-bold"
        >
          How can I help you today?
        </motion.h3>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mx-auto mt-1 max-w-[300px] text-[13px] leading-relaxed"
          style={{ color: palette.muted }}
        >
          Tell me what you want to do with your events. I prepare the change, you review it, and nothing is saved until you
          confirm.
        </motion.p>
      </div>

      <div className="mt-5 space-y-2">
        {ASSISTANT_SUGGESTIONS.map(({ icon: Icon, label, message }, i) => (
          <motion.button
            key={label}
            type="button"
            onClick={() => onPick(message)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.4 + i * 0.08 }}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            className="group flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left"
            style={{ background: palette.chipBg, borderColor: palette.chipBorder, color: palette.text }}
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{ background: withAlpha(palette.primary, palette.isDark ? 0.22 : 0.16), color: palette.primary }}
            >
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <span className="flex-1 text-[13px] font-semibold">{label}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 opacity-40 transition-all group-hover:translate-x-0.5 group-hover:opacity-90"
              style={{ color: palette.primary }}
            />
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
