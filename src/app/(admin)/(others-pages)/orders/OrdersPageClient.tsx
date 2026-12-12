'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { eventService } from '@/api/eventService';
import { usePublishedEventsSync } from '@/hooks/usePublishedEventsSync';
import { EventResponse } from '@/types/event.types';
import EventOrdersTable from '@/components/orders/EventOrdersTable';
import OrdersHero from '@/components/orders/OrdersHero';
import OrdersSkeleton from '@/components/orders/OrdersSkeleton';
import { StatusMessage } from '@/components/ecommerce/dashboardShared';

export default function OrdersPageClient() {
    const [events, setEvents] = useState<EventResponse[]>([]);
    const [selectedEventId, setSelectedEventId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadToken, setReloadToken] = useState(0);
    const [ordersBusy, setOrdersBusy] = useState(false);

    const fetchEvents = useCallback(async () => {
        const orgId = localStorage.getItem('orgId');
        if (!orgId) {
            setError('Organization not found. Please log in again.');
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);
            const data = await eventService.getOrgEvents(orgId);
            const published = data.filter(e => e.status === 'PUBLISHED');
            setEvents(published);
            if (published.length > 0) setSelectedEventId(published[0].id);
        } catch (err) {
            setError(err instanceof Error && err.message ? err.message : 'Failed to load events.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    // The assistant (or something else) changed data: refresh the event list quietly
    usePublishedEventsSync({ setEvents, setSelectedEventId });

    const selectedEvent = events.find(e => e.id === selectedEventId);

    // ── Loading ──
    if (isLoading) return <OrdersSkeleton />;

    // ── Error ──
    if (error) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <StatusMessage variant="error" title="Could not load orders" text={error} onRetry={fetchEvents} />
            </div>
        );
    }

    // ── No events ──
    if (events.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <StatusMessage
                    variant="empty"
                    title="No Events Found"
                    text="Create and publish an event to start receiving orders."
                >
                    <Link
                        href="/events"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                        <Plus className="h-4 w-4" /> Go to Events
                    </Link>
                </StatusMessage>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">

            <OrdersHero
                events={events}
                selectedEvent={selectedEvent}
                selectedEventId={selectedEventId}
                onSelect={setSelectedEventId}
                loading={ordersBusy}
                onReload={() => setReloadToken((n) => n + 1)}
            />

            {/* ── Orders (starts fresh whenever another event is picked) ── */}
            {selectedEventId && (
                <EventOrdersTable
                    key={selectedEventId}
                    eventId={selectedEventId}
                    reloadToken={reloadToken}
                    onBusyChange={setOrdersBusy}
                />
            )}
        </div>
    );
}
