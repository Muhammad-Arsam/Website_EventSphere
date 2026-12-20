'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import { useTheme } from '@/context/ThemeContext';
import { useAppRole } from '@/context/AccessContext';
import { getOrgId } from '@/utils/token';

import ChatHeader from '../chatbot/parts/ChatHeader';
import ChatInput from '../chatbot/parts/ChatInput';
import ChatLauncher from '../chatbot/parts/ChatLauncher';
import ChatMessages from '../chatbot/parts/ChatMessages';
import { ChatMsg } from '../chatbot/parts/types';
import { buildAssistantPalette } from './assistantTheme';
import ActionCard from './parts/ActionCard';
import AssistantWelcome from './parts/AssistantWelcome';
import {
  ASSISTANT_FOOTER_NOTE,
  ASSISTANT_LAUNCHER_HINT,
  ASSISTANT_MAX_MESSAGE_LENGTH,
  ASSISTANT_PLACEHOLDER,
  ASSISTANT_SUBTITLE,
  ASSISTANT_TITLE,
  ASSISTANT_TYPING_PHRASES,
} from './parts/assistantConstants';
import { useOrganizerAssistant } from './parts/useOrganizerAssistant';

// The assistant for organizers: floating button + chat panel on every organizer page.
// It is mounted once in the dashboard layout. Attendees and team members never see it.
export default function OrganizerAssistant() {
  const { isOrganizer, isReady } = useAppRole();
  usePathname(); // render again after every page change, so a changed organization id is noticed

  if (!isReady || !isOrganizer) return null;

  const scope = getOrgId() || 'default'; // one saved chat per organization
  return <AssistantWidget key={scope} scope={scope} />;
}

function AssistantWidget({ scope }: { scope: string }) {
  const reduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const palette = useMemo(() => buildAssistantPalette(theme === 'dark'), [theme]);

  const [open, setOpen] = useState(false);
  const chat = useOrganizerAssistant({ scope });
  const { settleMessages } = chat;

  const closePanel = useCallback(() => setOpen(false), []);
  const openPanel = () => {
    settleMessages(); // do not replay typing for messages that arrived while the panel was closed
    setOpen(true);
  };
  const togglePanel = () => (open ? closePanel() : openPanel());

  // Esc closes, and the page behind does not scroll when the panel is full screen (mobile)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', onKey);

    const isMobile = window.matchMedia('(max-width: 639px)').matches;
    const previousOverflow = document.body.style.overflow;
    if (isMobile) document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, closePanel]);

  // the confirmation cards under the assistant messages
  const renderMessageExtra = (msg: ChatMsg) =>
    msg.actions && msg.actions.length > 0 && !msg.streaming ? (
      <>
        {msg.actions.map((action) => (
          <ActionCard
            key={action.id}
            action={action}
            palette={palette}
            onConfirm={() => chat.confirmAction(msg.id, action.id)}
            onDismiss={() => chat.dismissAction(msg.id, action.id)}
          />
        ))}
      </>
    ) : null;

  return (
    <div>
      {/* ── Chat panel ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="assistant-panel"
            role="dialog"
            aria-label={ASSISTANT_TITLE}
            initial={{ opacity: 0, y: 40, scale: reduceMotion ? 1 : 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: reduceMotion ? 1 : 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-x-0 top-0 bottom-0 h-dvh z-100000 flex flex-col overflow-hidden border backdrop-blur-2xl sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[660px] sm:max-h-[calc(100dvh-7.5rem)] sm:w-[420px] sm:rounded-[28px]"
            style={{
              background: palette.panelBackground,
              borderColor: palette.panelBorder,
              boxShadow: palette.panelShadow,
              color: palette.text,
              transformOrigin: 'bottom right',
            }}
          >
            <ChatHeader
              palette={palette}
              eventTitle={ASSISTANT_TITLE}
              subtitle={ASSISTANT_SUBTITLE}
              showNewChat={chat.messages.length > 0}
              onNewChat={chat.startNewChat}
              onClose={closePanel}
            />

            <ChatMessages
              palette={palette}
              eventTitle={ASSISTANT_TITLE}
              messages={chat.messages}
              isPending={chat.isPending}
              historyStatus="ready"
              onRetryHistory={() => undefined}
              onPick={chat.send}
              onTypingDone={chat.handleTypingDone}
              onRetry={chat.handleRetry}
              welcome={<AssistantWelcome key="welcome" palette={palette} onPick={chat.send} />}
              renderMessageExtra={renderMessageExtra}
              typingStatus={chat.status}
              typingPhrases={ASSISTANT_TYPING_PHRASES}
            />

            <ChatInput
              palette={palette}
              value={chat.input}
              onChange={chat.setInput}
              onSend={() => chat.send(chat.input)}
              isPending={chat.isBusy}
              placeholder={ASSISTANT_PLACEHOLDER}
              footerNote={ASSISTANT_FOOTER_NOTE}
              maxLength={ASSISTANT_MAX_MESSAGE_LENGTH}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating button (bottom right, like the landing pages) ── */}
      <ChatLauncher
        palette={palette}
        open={open}
        onOpen={openPanel}
        onToggle={togglePanel}
        hint={ASSISTANT_LAUNCHER_HINT}
        showHint={chat.messages.length === 0}
        positionClassName="bottom-5 right-5 sm:bottom-6 sm:right-6"
      />
    </div>
  );
}
