'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertCircle, Calendar, CheckCircle2, Clock, Hash, Mail, Phone, Search,
    ChevronDown, ChevronsUpDown, User, Wallet, X, ShoppingCart, Banknote,
} from 'lucide-react';
import { eventService } from '@/api/eventService';
import { EventOrder } from '@/types/event.types';
import KpiCard from '@/components/ecommerce/parts/KpiCard';
import { StatusMessage } from '@/components/ecommerce/dashboardShared';
import { motion } from 'framer-motion';
import { OrdersBodySkeleton } from './OrdersSkeleton';
import {
    PAGE_SIZE, SORT_OPTIONS,
    filterOrders, formatAmount, formatOrderDate, formatShortOrderDate, getInitials,
    getOrderCounts, getStatusBucket, sortOrders,
    type SortKey, type StatusBucket, type StatusFilter,
} from './ordersHelpers';

interface EventOrdersTableProps {
    eventId: string;
    reloadToken?: number; // the page increases this number when the refresh button in the hero is pressed
    onBusyChange?: (busy: boolean) => void; // tells the hero to spin its refresh icon
}

// Chip colors for every status (brand green = money received, amber = waiting, red = failed)
const BUCKET_STYLE: Record<StatusBucket, { chip: string; dot: string }> = {
    PAID: { chip: 'bg-brand-50 text-brand-700 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30', dot: 'bg-brand-500' },
    PENDING: { chip: 'bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20', dot: 'bg-amber-400' },
    FAILED: { chip: 'bg-red-50 text-red-600 ring-red-100 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20', dot: 'bg-red-500' },
    NEEDS_REFUND: { chip: 'bg-orange-100 text-orange-800 ring-orange-300 dark:bg-orange-500/20 dark:text-orange-300 dark:ring-orange-500/40', dot: 'bg-orange-500' },
    OTHER: { chip: 'bg-gray-100 text-gray-600 ring-gray-200 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10', dot: 'bg-gray-400' },
};

function StatusChip({ status }: { status?: string }) {
    const s = BUCKET_STYLE[getStatusBucket(status)];
    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${s.chip}`}>
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${s.dot}`} />
            {status ?? 'Unknown'}
        </span>
    );
}

const TH = 'px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400';

export default function EventOrdersTable({ eventId, reloadToken = 0, onBusyChange }: EventOrdersTableProps) {
    const [orders, setOrders] = useState<EventOrder[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<StatusFilter>('ALL');
    const [sort, setSort] = useState<SortKey>('newest');
    const [limit, setLimit] = useState(PAGE_SIZE);

    // Only the newest request may change the screen
    const requestId = useRef(0);
    const hasData = useRef(false);

    const loadOrders = useCallback(async () => {
        if (!eventId) return;
        const id = ++requestId.current;
        if (hasData.current) setIsRefreshing(true);
        else setIsLoading(true);
        setError(null);
        try {
            const data = await eventService.getEventOrders(eventId);
            if (id !== requestId.current) return;
            setOrders(data);
            hasData.current = true;
        } catch (err) {
            if (id !== requestId.current) return;
            setError(err instanceof Error && err.message ? err.message : 'Failed to load orders.');
        } finally {
            if (id === requestId.current) {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        }
    }, [eventId]);

    useEffect(() => {
        loadOrders();
        return () => {
            requestId.current += 1; // ignore a response that arrives after the page was closed
        };
    }, [loadOrders, reloadToken]);

    useEffect(() => {
        onBusyChange?.(isLoading || isRefreshing);
    }, [isLoading, isRefreshing, onBusyChange]);

    const counts = useMemo(() => getOrderCounts(orders), [orders]);
    const filtered = useMemo(
        () => sortOrders(filterOrders(orders, search, status), sort),
        [orders, search, status, sort],
    );
    const visible = filtered.slice(0, limit);

    // Changing a filter always starts again from the first page
    const changeSearch = (v: string) => { setSearch(v); setLimit(PAGE_SIZE); };
    const changeStatus = (v: StatusFilter) => { setStatus(v); setLimit(PAGE_SIZE); };
    const changeSort = (v: SortKey) => { setSort(v); setLimit(PAGE_SIZE); };
    const clearFilters = () => { setSearch(''); setStatus('ALL'); setLimit(PAGE_SIZE); };

    if (isLoading) return <OrdersBodySkeleton />;

    if (error && orders.length === 0) {
        return <StatusMessage variant="error" title="Failed to load orders" text={error} onRetry={loadOrders} />;
    }

    if (orders.length === 0) {
        return (
            <StatusMessage
                variant="empty"
                title="No orders yet"
                text="Orders will appear here once attendees start purchasing tickets."
            />
        );
    }

    const tabs: { value: StatusFilter; label: string; count: number }[] = [
        { value: 'ALL', label: 'All', count: counts.total },
        { value: 'PAID', label: 'Paid', count: counts.paid },
        { value: 'PENDING', label: 'Pending', count: counts.pending },
        { value: 'FAILED', label: 'Failed', count: counts.failed },
    ];

    return (
        <div className="space-y-6">

            {/* Summary cards (same cards as the dashboard) */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <KpiCard index={0} label="Total Orders" caption="All payment statuses" icon={ShoppingCart} value={counts.total} />
                <KpiCard
                    index={1}
                    label="Revenue"
                    caption="From paid orders only"
                    icon={Wallet}
                    prefix="Rs."
                    value={counts.revenue}
                    format={(n) => Math.round(n).toLocaleString()}
                />
                <KpiCard index={2} label="Paid" caption="Payment received" icon={CheckCircle2} value={counts.paid} />
                <KpiCard index={3} label="Pending" caption="Waiting for payment" icon={Clock} value={counts.pending} />
            </div>

            {/* Refresh failed, but the old orders stay visible */}
            {error && (
                <div role="alert" className="flex items-center gap-3 rounded-2xl border border-error-200 bg-error-50 p-4 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{error}</span>
                    <button type="button" onClick={loadOrders} className="font-semibold underline underline-offset-2">Try again</button>
                </div>
            )}

            {/* Table card */}
            <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-white/3">

                {/* Title + tools */}
                <div className="space-y-4 border-b border-gray-100 p-5 sm:p-6 dark:border-gray-800">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">Order Records</h3>
                                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                                    {filtered.length} of {orders.length}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Manage and track ticket purchases for your events.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
                        {/* Search */}
                       <div className="relative min-w-0 flex-1 lg:min-w-[320px]">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => changeSearch(e.target.value)}
                                placeholder="Search by name, email, phone or CNIC"
                                aria-label="Search orders"
                                className="h-11 w-full rounded-2xl border border-gray-200 bg-white pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => changeSearch('')}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        {/* Status tabs */}
                        <div role="tablist" aria-label="Filter by payment status" className="flex gap-1 overflow-x-auto rounded-2xl bg-gray-100/80 p-1 dark:bg-white/5">
                            {tabs.map((tab) => {
                                const active = status === tab.value;
                                return (
                                    <button
                                        key={tab.value}
                                        role="tab"
                                        aria-selected={active}
                                        type="button"
                                        onClick={() => changeStatus(tab.value)}
                                        className={`relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${active ? 'text-white' : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'}`}
                                    >
                                        {active && (
                                            <motion.span
                                                layoutId="orders-status-pill"
                                                className="absolute inset-0 rounded-xl bg-linear-to-br from-brand-700 to-brand-500 shadow-md shadow-brand-950/20"
                                                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                            />
                                        )}
                                        <span className="relative">{tab.label}</span>
                                        <span className={`relative rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${active ? 'bg-white/20 text-white' : 'bg-white text-gray-600 dark:bg-white/10 dark:text-gray-300'}`}>
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Sort */}
                        <div className="relative">
                            <select
                                value={sort}
                                onChange={(e) => changeSort(e.target.value as SortKey)}
                                aria-label="Sort orders"
                                className="h-11 w-full appearance-none rounded-2xl border border-gray-200 bg-white pl-4 pr-10 text-sm font-medium text-gray-700 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 lg:w-52"
                            >
                                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                            <ChevronsUpDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        </div>
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-14 text-center">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-300">
                            <Search className="h-7 w-7" />
                        </div>
                        <p className="mb-1 font-semibold text-gray-900 dark:text-white">No orders match your search</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Try a different word or status filter.</p>
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Desktop: table */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full table-fixed text-sm">
                                <thead>
                                    <tr className="bg-brand-25 dark:bg-white/5">
                                        <th className={`${TH} w-[20%]`}><span className="flex items-center gap-1.5"><Hash className="h-3.5 w-3.5" />Reference</span></th>
                                        <th className={`${TH} w-[26%]`}><span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" />Buyer</span></th>
                                        <th className={`${TH} w-[18%]`}><span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />Phone / CNIC</span></th>
                                        <th className={`${TH} w-[12%]`}><span className="flex items-center gap-1.5"><Banknote className="h-3.5 w-3.5" />Amount</span></th>
                                        <th className={`${TH} w-[12%]`}><span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" />Status</span></th>
                                        <th className={`${TH} w-[12%]`}><span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />Date</span></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {visible.map((order, idx) => (
                                        <tr key={order.orderId ?? idx} className="transition-colors hover:bg-brand-25/70 dark:hover:bg-white/3">
                                            <td className="px-5 py-4">
                                                <span className="block truncate rounded-lg bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300" title={order.orderReference}>
                                                    {order.orderReference ?? '—'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-100 to-brand-50 text-xs font-bold text-brand-700 ring-1 ring-brand-100 dark:from-brand-500/25 dark:to-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30">
                                                        {getInitials(order.buyerName)}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-semibold leading-snug text-gray-900 dark:text-white">{order.buyerName}</p>
                                                        <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                            <Mail className="h-3 w-3 shrink-0" />
                                                            <span className="truncate">{order.buyerEmail}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{order.buyerPhone ?? '—'}</p>
                                                <p className="mt-0.5 truncate font-mono text-[11px] text-gray-500 dark:text-gray-400">{order.buyerCnic ?? '—'}</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="text-sm font-extrabold tabular-nums text-gray-900 dark:text-white">{formatAmount(order.totalAmount)}</span>
                                            </td>
                                            <td className="px-5 py-4"><StatusChip status={order.paymentStatus} /></td>
                                            <td className="px-5 py-4">
                                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{formatOrderDate(order.createdAt)}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Phone and tablet: one card per order */}
                        <ul className="divide-y divide-gray-100 lg:hidden dark:divide-gray-800">
                            {visible.map((order, idx) => (
                                <li key={order.orderId ?? idx} className="space-y-3 p-4 sm:p-5">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="min-w-0 truncate rounded-lg bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                                            {order.orderReference ?? '—'}
                                        </span>
                                        <StatusChip status={order.paymentStatus} />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-100 to-brand-50 text-xs font-bold text-brand-700 ring-1 ring-brand-100 dark:from-brand-500/25 dark:to-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30">
                                            {getInitials(order.buyerName)}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-gray-900 dark:text-white">{order.buyerName}</p>
                                            <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                <Mail className="h-3 w-3 shrink-0" />
                                                <span className="truncate">{order.buyerEmail}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{order.buyerPhone ?? '—'}</span>
                                        <span className="font-mono">{order.buyerCnic ?? '—'}</span>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-3 dark:border-gray-700">
                                        <span className="text-base font-extrabold tabular-nums text-gray-900 dark:text-white">{formatAmount(order.totalAmount)}</span>
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                            <span className="sm:hidden">{formatShortOrderDate(order.createdAt)}</span>
                                            <span className="hidden sm:inline">{formatOrderDate(order.createdAt)}</span>
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {/* Show more */}
                        {filtered.length > visible.length && (
                            <div className="flex flex-col items-center gap-2 border-t border-gray-100 p-5 dark:border-gray-800">
                                <button
                                    type="button"
                                    onClick={() => setLimit((l) => l + PAGE_SIZE)}
                                    className="inline-flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-25 px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500 dark:hover:text-white"
                                >
                                    Show more <ChevronDown className="h-4 w-4" />
                                </button>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Showing {visible.length} of {filtered.length}
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
