'use client';

import { CheckCircle2, Clock, CreditCard, IdCard, Mail, Phone, Tag, Ticket } from 'lucide-react';
import type { AttendeeTicket } from '@/types/event.types';
import { formatCheckInTime, formatTicketDate, getInitials, isTicketCheckedIn } from './ticketsHelpers';

// One issued ticket. Brand green = checked in, amber = waiting for check-in.
export default function TicketCard({ ticket }: { ticket: AttendeeTicket }) {
  const checkedIn = isTicketCheckedIn(ticket);
  const checkInTime = formatCheckInTime(ticket.checkedInTime);

  const rows = [
    { icon: Mail, value: ticket.assignedEmail },
    { icon: Phone, value: ticket.assignedPhone },
    { icon: IdCard, value: ticket.assignedCnic },
  ];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-950/10 dark:border-gray-800 dark:bg-white/3 dark:hover:border-brand-500/30">
      <div className={`h-1.5 w-full bg-linear-to-r ${checkedIn ? 'from-brand-600 to-brand-300' : 'from-amber-400 to-amber-200'}`} />

      <div className="flex grow flex-col p-5">
        {/* Who + status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-100 to-brand-50 text-sm font-bold text-brand-700 ring-1 ring-brand-100 dark:from-brand-500/25 dark:to-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30">
              {getInitials(ticket.assignedName)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold text-gray-900 dark:text-white">{ticket.assignedName}</p>
              <span className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                <Tag className="h-3 w-3 shrink-0" />
                <span className="truncate">{ticket.tierName}</span>
              </span>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
              checkedIn
                ? 'bg-brand-50 text-brand-700 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30'
                : 'bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20'
            }`}
          >
            {checkedIn ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
            {checkedIn ? 'Checked In' : 'Pending'}
          </span>
        </div>

        {/* Contact details */}
        <div className="mt-5 space-y-2.5">
          {rows.map(({ icon: Icon, value }, i) => (
            <div key={i} className="flex min-w-0 items-center gap-3 text-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <Icon className="h-4 w-4" />
              </span>
              <span className={`truncate ${value ? 'font-medium text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}>
                {value || 'Not provided'}
              </span>
            </div>
          ))}
        </div>

        {/* Dashed "tear-off" line */}
        <div className="my-5 border-t border-dashed border-gray-200 dark:border-gray-700" />

        {/* Ticket and order numbers */}
        <div className="mt-auto space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1 font-mono font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300" title={ticket.ticketReference}>
              <Ticket className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">#{ticket.ticketReference.slice(0, 8)}</span>
            </span>
            <span className="inline-flex min-w-0 items-center gap-1 text-gray-500 dark:text-gray-400" title={ticket.orderReference}>
              <CreditCard className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Order: {ticket.orderReference.slice(0, 8)}</span>
            </span>
          </div>

          <p className="truncate text-xs text-gray-500 dark:text-gray-400">
            {ticket.eventName} · {formatTicketDate(ticket.eventDate)}
          </p>

          {checkedIn && checkInTime && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Checked in at {checkInTime}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
