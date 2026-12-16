'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Mail, Plus, Send, Users, X } from 'lucide-react';

export type EmailType = 'broadcast' | 'custom';

interface Props {
  eventTitle: string;
  emailType: EmailType;
  onEmailType: (type: EmailType) => void;
  subject: string;
  onSubject: (value: string) => void;
  messageBody: string;
  onMessageBody: (value: string) => void;
  customEmails: string[];
  customEmailInput: string;
  onCustomEmailInput: (value: string) => void;
  onAddEmail: () => void;
  onRemoveEmail: (email: string) => void;
  isSending: boolean;
  onSend: () => void;
}

const INPUT =
  'w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white';
const LABEL = 'mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200';

export default function ComposePanel({
  eventTitle, emailType, onEmailType, subject, onSubject, messageBody, onMessageBody,
  customEmails, customEmailInput, onCustomEmailInput, onAddEmail, onRemoveEmail, isSending, onSend,
}: Props) {
  const types: { value: EmailType; label: string; icon: React.ElementType }[] = [
    { value: 'broadcast', label: 'Broadcast to All Attendees', icon: Users },
    { value: 'custom', label: 'Custom Announcements', icon: Plus },
  ];

  const audience =
    emailType === 'broadcast'
      ? `Everyone who holds a ticket for ${eventTitle}`
      : customEmails.length === 0
        ? 'No recipients added yet'
        : `${customEmails.length} ${customEmails.length === 1 ? 'recipient' : 'recipients'}`;

  return (
    <div className="rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-center gap-3 border-b border-gray-100 p-5 sm:p-6 dark:border-gray-800">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
          <Mail className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">Compose Email</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">Write one message and choose who receives it.</p>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {/* Type switch (the green pill slides to the chosen option) */}
        <div role="tablist" aria-label="Who receives the email" className="grid grid-cols-1 gap-1 rounded-2xl bg-gray-100/80 p-1 sm:grid-cols-2 dark:bg-white/5">
          {types.map((t) => {
            const active = emailType === t.value;
            const Icon = t.icon;
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onEmailType(t.value)}
                className={`relative flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${active ? 'text-white' : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'}`}
              >
                {active && (
                  <motion.span
                    layoutId="email-type-pill"
                    className="absolute inset-0 rounded-xl bg-linear-to-br from-brand-700 to-brand-500 shadow-md shadow-brand-950/20"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Custom recipients */}
        <AnimatePresence initial={false}>
          {emailType === 'custom' && (
            <motion.div
              key="recipients"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="space-y-3 rounded-2xl border border-brand-100 bg-brand-25 p-4 dark:border-brand-500/20 dark:bg-white/5">
                <label htmlFor="email-recipient-input" className="block text-sm font-semibold text-gray-700 dark:text-gray-200">Recipients</label>

                {customEmails.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {customEmails.map((email) => (
                      <motion.span
                        key={email}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white py-1 pl-3 pr-1.5 text-sm font-medium text-brand-800 ring-1 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/30"
                      >
                        <span className="truncate">{email}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveEmail(email)}
                          aria-label={`Remove ${email}`}
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-brand-600 transition hover:bg-red-50 hover:text-red-600 dark:text-brand-300 dark:hover:bg-red-500/15"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </motion.span>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    id="email-recipient-input"
                    type="email"
                    value={customEmailInput}
                    onChange={(e) => onCustomEmailInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        onAddEmail();
                      }
                    }}
                    placeholder="attendee@example.com"
                    className={INPUT}
                  />
                  <button
                    type="button"
                    onClick={onAddEmail}
                    className="shrink-0 rounded-2xl border border-brand-200 bg-white px-5 text-sm font-semibold text-brand-700 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white active:scale-[0.98] dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500 dark:hover:text-white"
                  >
                    Add
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Press Enter to add an address quickly.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subject */}
        <div>
          <label htmlFor="email-subject" className={LABEL}>Subject</label>
          <input
            id="email-subject"
            type="text"
            value={subject}
            onChange={(e) => onSubject(e.target.value)}
            placeholder="Your event update..."
            className={INPUT}
          />
        </div>

        {/* Message */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="email-message" className="text-sm font-semibold text-gray-700 dark:text-gray-200">Message</label>
            <span className="text-xs tabular-nums text-gray-400">{messageBody.length} characters</span>
          </div>
          <textarea
            id="email-message"
            rows={8}
            value={messageBody}
            onChange={(e) => onMessageBody(e.target.value)}
            placeholder="Write your email content here..."
            className={`${INPUT} resize-y leading-relaxed`}
          />
        </div>

        {/* Send */}
        <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
          <p className="flex min-w-0 items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Users className="h-4 w-4 shrink-0 text-brand-500" />
            <span className="truncate">To: {audience}</span>
          </p>
          <button
            type="button"
            onClick={onSend}
            disabled={isSending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-br from-brand-600 to-brand-500 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-brand-950/15 transition-all hover:from-brand-700 hover:to-brand-600 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {isSending ? 'Sending...' : 'Send Announcement'}
          </button>
        </div>
      </div>
    </div>
  );
}
