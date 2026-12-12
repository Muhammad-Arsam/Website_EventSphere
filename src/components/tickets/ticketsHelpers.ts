// Small helper functions for the Tickets page (no React here).

import type { AttendeeTicket } from '@/types/event.types';

export type StatusFilter = 'ALL' | 'CHECKED_IN' | 'PENDING';
export type SortKey = 'default' | 'name-az' | 'name-za' | 'recent-checkin';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: 'Default order' },
  { value: 'name-az', label: 'Name: A to Z' },
  { value: 'name-za', label: 'Name: Z to A' },
  { value: 'recent-checkin', label: 'Recently checked in' },
];

export const PAGE_SIZE = 12;

// Same rule the page always used
export const isTicketCheckedIn = (ticket: AttendeeTicket): boolean =>
  ticket.checkedIn ?? ticket.ticketStatus === 'checked_in';

export const getInitials = (name?: string): string => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

export const formatTicketDate = (value?: string): string => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export const formatCheckInTime = (value?: string | null): string => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString();
};

export interface TicketCounts {
  total: number;
  checkedIn: number;
  pending: number;
  rate: number; // percent, 0 to 100
}

export const getTicketCounts = (tickets: AttendeeTicket[]): TicketCounts => {
  const checkedIn = tickets.filter(isTicketCheckedIn).length;
  const total = tickets.length;
  return { total, checkedIn, pending: total - checkedIn, rate: total > 0 ? Math.round((checkedIn / total) * 100) : 0 };
};

// Every ticket tier that appears in the list, with how many tickets it has
export const getTiers = (tickets: AttendeeTicket[]): { name: string; count: number }[] => {
  const map = new Map<string, number>();
  for (const t of tickets) {
    const name = t.tierName || 'Unknown';
    map.set(name, (map.get(name) ?? 0) + 1);
  }
  return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
};

export const filterTickets = (tickets: AttendeeTicket[], query: string, status: StatusFilter, tier: string): AttendeeTicket[] => {
  const q = query.trim().toLowerCase();
  return tickets.filter((t) => {
    const checkedIn = isTicketCheckedIn(t);
    if (status === 'CHECKED_IN' && !checkedIn) return false;
    if (status === 'PENDING' && checkedIn) return false;
    if (tier !== 'ALL' && (t.tierName || 'Unknown') !== tier) return false;
    if (!q) return true;
    return [t.assignedName, t.assignedEmail, t.assignedPhone, t.assignedCnic, t.ticketReference, t.orderReference, t.tierName]
      .some((v) => v?.toLowerCase().includes(q));
  });
};

export const sortTickets = (tickets: AttendeeTicket[], sort: SortKey): AttendeeTicket[] => {
  const list = [...tickets];
  const checkInTime = (t: AttendeeTicket) => {
    const ms = t.checkedInTime ? new Date(t.checkedInTime).getTime() : NaN;
    return Number.isFinite(ms) ? ms : -Infinity;
  };
  switch (sort) {
    case 'name-az': return list.sort((a, b) => (a.assignedName || '').localeCompare(b.assignedName || ''));
    case 'name-za': return list.sort((a, b) => (b.assignedName || '').localeCompare(a.assignedName || ''));
    case 'recent-checkin': return list.sort((a, b) => checkInTime(b) - checkInTime(a));
    case 'default':
    default: return list;
  }
};
