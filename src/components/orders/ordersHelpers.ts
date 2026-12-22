// Small helper functions for the Orders page (no React here).
// Unknown payment statuses never break the page: they show as a neutral chip and count only in "All".

import type { EventOrder } from '@/types/event.types';

export type StatusBucket = 'PAID' | 'PENDING' | 'FAILED' | 'NEEDS_REFUND' | 'OTHER';
export type StatusFilter = 'ALL' | 'PAID' | 'PENDING' | 'FAILED';
export type SortKey = 'newest' | 'oldest' | 'amount-high' | 'amount-low';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'amount-high', label: 'Amount: high to low' },
  { value: 'amount-low', label: 'Amount: low to high' },
];

export const PAGE_SIZE = 10;

// PAID and SUCCESS both mean "money received". FAILED and CANCELLED both mean "no money".
export const getStatusBucket = (status?: string): StatusBucket => {
  const s = (status || '').toUpperCase();
  if (s === 'PAID' || s === 'SUCCESS') return 'PAID';
  if (s === 'PENDING') return 'PENDING';
  if (s === 'FAILED' || s === 'CANCELLED') return 'FAILED';
  if (s === 'NEEDS_REFUND') return 'NEEDS_REFUND';
  return 'OTHER';
};

export const formatOrderDate = (value?: string): string => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(d);
};

export const formatShortOrderDate = (value?: string): string => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(d);
};

export const formatAmount = (value?: number): string => `Rs.${(value ?? 0).toLocaleString()}`;

export const getInitials = (name?: string): string => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

export interface OrderCounts {
  total: number;
  paid: number;
  pending: number;
  failed: number;
  revenue: number; // only from paid orders
}

export const getOrderCounts = (orders: EventOrder[]): OrderCounts => {
  const counts: OrderCounts = { total: orders.length, paid: 0, pending: 0, failed: 0, revenue: 0 };
  for (const order of orders) {
    const bucket = getStatusBucket(order.paymentStatus);
    if (bucket === 'PAID') {
      counts.paid += 1;
      counts.revenue += order.totalAmount || 0;
    } else if (bucket === 'PENDING') counts.pending += 1;
    else if (bucket === 'FAILED') counts.failed += 1;
  }
  return counts;
};

export const filterOrders = (orders: EventOrder[], query: string, status: StatusFilter): EventOrder[] => {
  const q = query.trim().toLowerCase();
  return orders.filter((o) => {
    if (status !== 'ALL' && getStatusBucket(o.paymentStatus) !== status) return false;
    if (!q) return true;
    return [o.buyerName, o.buyerEmail, o.orderReference, o.paymentStatus, o.buyerPhone, o.buyerCnic]
      .some((v) => v?.toLowerCase().includes(q));
  });
};

export const sortOrders = (orders: EventOrder[], sort: SortKey): EventOrder[] => {
  const time = (o: EventOrder) => {
    const t = o.createdAt ? new Date(o.createdAt).getTime() : NaN;
    return Number.isFinite(t) ? t : 0;
  };
  const amount = (o: EventOrder) => o.totalAmount || 0;
  const list = [...orders];
  switch (sort) {
    case 'oldest': return list.sort((a, b) => time(a) - time(b));
    case 'amount-high': return list.sort((a, b) => amount(b) - amount(a));
    case 'amount-low': return list.sort((a, b) => amount(a) - amount(b));
    case 'newest':
    default: return list.sort((a, b) => time(b) - time(a));
  }
};
