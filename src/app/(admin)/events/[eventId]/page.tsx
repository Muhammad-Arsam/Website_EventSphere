'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { eventService } from '@/api/eventService';
import { ticketService } from '@/api/ticketService';
import { EventResponse, SubEvent } from '@/types/event.types';
import { TicketTier } from '@/types/ticket.types';

import SubEventList from '@/components/sub-events/SubEventList';
import SubEventModal from '@/components/sub-events/SubEventModal';

import TicketTierModal from '@/components/ticket/TicketTierModal';
import TicketTierList from '@/components/ticket/TicketTiersList';

import PublishingTab from '@/components/events/PublishingTab';
import DiscountTab from '@/components/events/DiscountTab';
import SponsorTab from '@/components/events/SponsorTab';

import {
    CalendarDays,
    MapPin,
    ArrowLeft,
    Image as ImageIcon,
    Clock,
    Building2,
    Tag,
    AlignLeft,
    Globe2,
    CalendarX2,
    Info,
    ListTodo,
    Ticket,
    Rocket,
    Handshake,
} from 'lucide-react';
import Button from '@/components/ui/button/Button';
import { useOnDataChanged } from '@/utils/dataSync';
import { motion } from 'framer-motion';
import { PANEL, TabEmpty, TabHeader, TabSkeleton } from '@/components/events/eventTabShared';

type TabType = 'overview' | 'agenda' | 'tickets' | 'discounts' | 'sponsors' | 'publishing';

export default function EventDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = params.eventId as string;

    const [event, setEvent] = useState<EventResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<TabType>('overview');

    // --- Sub-Event State ---
    const [subEvents, setSubEvents] = useState<SubEvent[]>([]);
    const [isSubEventsLoading, setIsSubEventsLoading] = useState(false); // ✅ Added
    const [isSubEventModalOpen, setIsSubEventModalOpen] = useState(false);
    const [editingSubEvent, setEditingSubEvent] = useState<SubEvent | null>(null);

    // --- Ticket Tier State ---
    const [ticketTiers, setTicketTiers] = useState<TicketTier[]>([]);
    const [isTicketsLoading, setIsTicketsLoading] = useState(false); // ✅ Added
    const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
    const [editingTicketTier, setEditingTicketTier] = useState<TicketTier | null>(null);

    // Fetch Main Event
    useEffect(() => {
        const fetchEvent = async () => {
            if (!eventId) return;
            try {
                setIsLoading(true);
                const data = await eventService.getOrgEventById(eventId);
                setEvent(data);
            } catch (err: any) {
                setError(err.message || 'Failed to load event details.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchEvent();
    }, [eventId]);

    // Fetch Sub-Events List
    const fetchSubEventsList = useCallback(async () => {
        if (!eventId) return;
        setIsSubEventsLoading(true); // ✅ Added
        try {
            const data = await eventService.getAllSubEvents(eventId);
            setSubEvents(data);
        } catch (err) {
            console.error("Failed to load agenda items", err);
        } finally {
            setIsSubEventsLoading(false); // ✅ Added
        }
    }, [eventId]);

    // Fetch Ticket Tiers List
    const fetchTicketTiersList = useCallback(async () => {
        if (!eventId) return;
        setIsTicketsLoading(true); // ✅ Added
        try {
            const data = await ticketService.getAllTicketTiers(eventId);
            setTicketTiers(data);
        } catch (err) {
            console.error("Failed to load ticket tiers", err);
        } finally {
            setIsTicketsLoading(false); // ✅ Added
        }
    }, [eventId]);

    // Load sub-events or tickets when respective tab is clicked
    useEffect(() => {
        if (activeTab === 'agenda') {
            fetchSubEventsList();
        } else if (activeTab === 'tickets') {
            fetchTicketTiersList();
        }
    }, [activeTab, fetchSubEventsList, fetchTicketTiersList]);

    // The assistant (or something else) changed data: reload the event and the open tab's list quietly,
    // without loading spinners, so the organizer sees the change without refreshing the page.
    useOnDataChanged(async () => {
        if (!eventId) return;
        try {
            setEvent(await eventService.getOrgEventById(eventId));
        } catch {
            // keep what is shown
        }
        try {
            if (activeTab === 'agenda') setSubEvents(await eventService.getAllSubEvents(eventId));
            else if (activeTab === 'tickets') setTicketTiers(await ticketService.getAllTicketTiers(eventId));
        } catch {
            // keep what is shown
        }
    });

    const handleEditSubEvent = (subEvent: SubEvent) => {
        setEditingSubEvent(subEvent);
        setIsSubEventModalOpen(true);
    };

    const formatDate = (dateString: string) => {
        return new Intl.DateTimeFormat('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        }).format(new Date(dateString));
    };

    const formatTime = (dateString: string) => {
        return new Intl.DateTimeFormat('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        }).format(new Date(dateString));
    };

    const handleStatusChange = (newStatus: string) => {
        setEvent((prev) => prev ? { ...prev, status: newStatus } : prev);
    };

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20" aria-busy="true" aria-label="Loading event details">
                <div className="h-10 w-40 animate-pulse rounded-full bg-white/60 dark:bg-white/5" />
                <div className="h-[260px] animate-pulse rounded-3xl bg-white/60 dark:bg-white/5 md:h-[340px]" />
                <div className="h-14 animate-pulse rounded-2xl bg-white/60 dark:bg-white/5" />
                <div className="grid items-start gap-8 lg:grid-cols-3">
                    <div className="space-y-5 lg:col-span-2">
                        <div className="h-5 w-40 animate-pulse rounded-lg bg-white/70 dark:bg-white/5" />
                        <div className="h-12 w-3/4 animate-pulse rounded-xl bg-white/70 dark:bg-white/5" />
                        <div className="h-48 animate-pulse rounded-3xl bg-white/60 dark:bg-white/5" />
                    </div>
                    <div className="h-96 animate-pulse rounded-3xl bg-white/60 dark:bg-white/5" />
                </div>
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
                <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6 ring-1 ring-red-100 dark:bg-red-500/10 dark:ring-red-500/20">
                    <CalendarX2 className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Oops! Something went wrong</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">{error || "We couldn't find the event you're looking for."}</p>
                <Button onClick={() => router.back()} className="rounded-2xl!">Go Back to Events</Button>
            </div>
        );
    }

    const tabs: { id: TabType; label: string; icon: React.ElementType }[] = [
        { id: 'overview', label: 'Overview', icon: Info },
        { id: 'agenda', label: 'Agenda', icon: ListTodo },
        { id: 'tickets', label: 'Tickets', icon: Ticket },
        { id: 'discounts', label: 'Discounts', icon: Tag },
        { id: 'sponsors', label: 'Sponsors', icon: Handshake },
        { id: 'publishing', label: 'Publishing', icon: Rocket },
    ];

    const isDraft = event.status === 'DRAFT';

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">

            {/* Header Navigation */}
            <button
                onClick={() => router.back()}
                className="group inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-gray-600 shadow-sm backdrop-blur-xl transition-all hover:border-brand-200 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:text-brand-300"
            >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition-transform group-hover:-translate-x-0.5 dark:bg-brand-500/15 dark:text-brand-300">
                    <ArrowLeft className="w-4 h-4" />
                </span>
                Back to Events
            </button>

            {/* Cover Image */}
            <div className="group relative flex h-[260px] w-full items-center justify-center overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm md:h-[340px] dark:border-gray-800 dark:bg-white/3">
                {event.imageUrl ? (
                    <>
                        <div
                            className="absolute inset-0 w-full h-full bg-cover bg-center opacity-30 blur-2xl scale-110"
                            style={{ backgroundImage: `url(${event.imageUrl})` }}
                        />
                        <div className="absolute inset-0 bg-white/40 dark:bg-black/30"></div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={event.imageUrl}
                            alt={event.title}
                            className="relative z-10 w-full h-full object-contain p-4 md:p-6 drop-shadow-xl transition-transform duration-700 group-hover:scale-105"
                        />
                    </>
                ) : (
                    <div className="relative flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-brand-50 via-white to-brand-100 text-brand-500/60 dark:from-brand-900/60 dark:via-brand-950 dark:to-brand-900/40 dark:text-brand-300/50">
                        <div
                            className="pointer-events-none absolute inset-0 opacity-60"
                            style={{ backgroundImage: 'radial-gradient(rgba(47,160,132,0.18) 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                            aria-hidden="true"
                        />
                        <ImageIcon className="relative w-14 h-14 mb-3" strokeWidth={1.5} />
                        <span className="relative text-xs font-semibold tracking-widest uppercase">No Cover Image</span>
                    </div>
                )}
                <div className="absolute top-5 right-5 z-20 flex items-center gap-2 rounded-full bg-black/45 px-3.5 py-1.5 text-xs font-bold text-white ring-1 ring-white/20 backdrop-blur-md">
                    <span className={`w-2 h-2 rounded-full ${isDraft ? 'bg-amber-300' : 'bg-brand-300'}`}></span>
                    {event.status}
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="rounded-2xl border border-white/50 bg-white/70 p-1.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
                <nav className="flex gap-1 overflow-x-auto scrollbar-hide" aria-label="Tabs" role="tablist">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveTab(tab.id)}
                                className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${isActive
                                    ? 'text-white'
                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                                    }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="event-details-tab-pill"
                                        className="absolute inset-0 rounded-xl bg-linear-to-br from-brand-700 to-brand-500 shadow-md shadow-brand-950/20"
                                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                    />
                                )}
                                <Icon className="relative w-4.5 h-4.5 shrink-0" />
                                <span className="relative">{tab.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* TAB CONTENT: OVERVIEW */}
            {activeTab === 'overview' && (
                <div className="grid lg:grid-cols-3 gap-8 lg:gap-10 items-start animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="lg:col-span-2 space-y-8">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wider rounded-full ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                                    {event.categoryName || 'Uncategorized'}
                                </span>
                                {event.layoutType && (
                                    <span className="px-3 py-1 bg-white text-gray-600 text-xs font-semibold uppercase tracking-wider rounded-full ring-1 ring-gray-200 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10">
                                        {event.layoutType}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight mb-3 tracking-tight">
                                {event.title}
                            </h1>
                            <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 font-medium">
                                Organized by <span className="text-brand-700 dark:text-brand-300 font-semibold">{event.organizationName || 'Unknown Organization'}</span>
                            </p>
                        </div>

                        <div className={`${PANEL} p-6 sm:p-8 relative overflow-hidden`}>
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-linear-to-b from-brand-500 to-brand-300"></div>
                            <div className="flex items-center gap-3 mb-5">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                                    <AlignLeft className="w-5 h-5" />
                                </span>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">About this event</h2>
                            </div>
                            <div className="max-w-none text-gray-600 dark:text-gray-400 leading-relaxed">
                                {event.description && event.description.trim() !== '' ? (
                                    <p className="whitespace-pre-line">{event.description}</p>
                                ) : (
                                    <p className="italic text-gray-400">No description has been provided for this event yet.</p>
                                )}
                            </div>
                        </div>

                        {event.tags && event.tags.length > 0 && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-gray-900 dark:text-white font-bold text-lg">
                                    <Tag className="w-5 h-5 text-brand-500" />
                                    Tags
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {event.tags.map((tag, idx) => (
                                        <span key={idx} className="px-3.5 py-1.5 bg-white text-gray-600 text-sm font-medium rounded-full ring-1 ring-gray-200 transition-colors hover:ring-brand-300 hover:text-brand-700 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-1">
                        <div className="sticky top-8 space-y-4">
                            <div className={`${PANEL} overflow-hidden`}>
                                <div className="bg-brand-25 px-6 py-4 border-b border-gray-100 flex justify-between items-center dark:bg-white/5 dark:border-gray-800">
                                    <h3 className="font-bold text-gray-900 dark:text-white">Event Details</h3>
                                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">ID: {event.id.split('-')[0]}</span>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div className="space-y-5">
                                        {[
                                            { label: 'Starts', value: event.startDateTime },
                                            { label: 'Ends', value: event.endDateTime },
                                        ].map((row) => (
                                            <div key={row.label} className="flex items-start gap-4">
                                                <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                                                    <CalendarDays className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{row.label}</p>
                                                    <p className="font-bold text-gray-900 dark:text-white">{formatDate(row.value)}</p>
                                                    <p className="text-gray-600 dark:text-gray-400 mt-0.5 flex items-center gap-1.5 text-sm">
                                                        <Clock className="w-4 h-4 text-gray-400" /> {formatTime(row.value)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <hr className="border-gray-100 dark:border-gray-800" />
                                    <div className="space-y-5">
                                        <div className="flex items-start gap-4">
                                            <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                                                <MapPin className="w-5 h-5" />
                                            </div>
                                            <div className="space-y-1 grow min-w-0">
                                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Location</p>
                                                <p className="font-bold text-gray-900 dark:text-white">{event.venue || 'Venue TBA'}</p>
                                                <div className="text-gray-600 dark:text-gray-400 text-sm space-y-1 mt-2">
                                                    {event.address && <p className="flex items-start gap-2"><Building2 className="w-4 h-4 shrink-0 mt-0.5" /> {event.address}</p>}
                                                    <p className="flex items-center gap-2"><Globe2 className="w-4 h-4 shrink-0" /> {[event.city, event.state, event.country].filter(Boolean).join(', ')}</p>
                                                </div>
                                            </div>
                                        </div>
                                        {event.lat && event.lon ? (
                                            <div className="w-full h-40 rounded-2xl overflow-hidden ring-1 ring-brand-100 shadow-inner dark:ring-brand-500/30">
                                                <iframe
                                                    title="OSM Map"
                                                    width="100%"
                                                    height="100%"
                                                    frameBorder="0"
                                                    scrolling="no"
                                                    marginHeight={0}
                                                    marginWidth={0}
                                                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${event.lon - 0.01},${event.lat - 0.01},${event.lon + 0.01},${event.lat + 0.01}&layer=mapnik&marker=${event.lat},${event.lon}`}
                                                    className="w-full h-full"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center h-40 rounded-2xl bg-brand-25 border border-dashed border-brand-200 text-brand-500/70 dark:bg-white/5 dark:border-brand-500/30">
                                                <MapPin className="w-8 h-8 mb-2 opacity-50" />
                                                <p className="text-sm font-medium">Location Map TBA</p>
                                                <p className="text-xs text-gray-400">Provide coordinates in the Edit form.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="px-4 text-xs text-center text-gray-500 dark:text-gray-400 space-y-1">
                                {event.createdAt && <p>Created: {new Date(event.createdAt).toLocaleDateString()}</p>}
                                {event.modifiedAt && <p>Last modified: {new Date(event.modifiedAt).toLocaleDateString()}</p>}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: AGENDA */}
            {activeTab === 'agenda' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">

                    {/* Loading → Empty → Content */}
                    {isSubEventsLoading ? (
                        <TabSkeleton rows={3} />

                    ) : subEvents.length === 0 ? (
                        <TabEmpty
                            icon={ListTodo}
                            title="No agenda items yet"
                            text="Start building your event schedule by adding sessions, workshops, or breaks."
                            actionLabel="Add Sub-Event"
                            onAction={() => {
                                setEditingSubEvent(null);
                                setIsSubEventModalOpen(true);
                            }}
                        />

                    ) : (
                        <>
                            <TabHeader
                                title="Event Agenda"
                                subtitle="Manage the schedule and activities."
                                count={subEvents.length}
                                actionLabel="Add Sub-Event"
                                onAction={() => {
                                    setEditingSubEvent(null);
                                    setIsSubEventModalOpen(true);
                                }}
                            />
                            <SubEventList
                                eventId={eventId}
                                subEvents={subEvents}
                                onEdit={(subEvent) => handleEditSubEvent(subEvent)}
                                onRefresh={fetchSubEventsList}
                            />
                        </>
                    )}
                    <SubEventModal
                        isOpen={isSubEventModalOpen}
                        onClose={() => {
                            setIsSubEventModalOpen(false);
                            setEditingSubEvent(null);
                        }}
                        eventId={eventId}
                        existingSubEvent={editingSubEvent}
                        onSuccess={fetchSubEventsList}
                    />
                </div>
            )
            }

            {/* TAB CONTENT: TICKETS */}
            {
                activeTab === 'tickets' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6 w-full max-w-full">

                        {/* Loading → Empty → Content */}
                        {isTicketsLoading ? (
                            <TabSkeleton rows={3} />

                        ) : ticketTiers.length === 0 ? (
                            <TabEmpty
                                icon={Ticket}
                                title="No ticket tiers yet"
                                text="Create and manage ticket pricing, capacity, and availability for your attendees."
                                actionLabel="Add Ticket Tier"
                                onAction={() => {
                                    setEditingTicketTier(null);
                                    setIsTicketModalOpen(true);
                                }}
                            />

                        ) : (
                            <>
                                <TabHeader
                                    title="Ticket Tiers"
                                    subtitle="Manage pricing and capacities."
                                    count={ticketTiers.length}
                                    actionLabel="Add Ticket Tier"
                                    onAction={() => {
                                        setEditingTicketTier(null);
                                        setIsTicketModalOpen(true);
                                    }}
                                />
                                <TicketTierList
                                    eventId={eventId}
                                    ticketTiers={ticketTiers}
                                    onEdit={(ticket: TicketTier) => {
                                        setEditingTicketTier(ticket);
                                        setIsTicketModalOpen(true);
                                    }}
                                    onRefresh={fetchTicketTiersList}
                                />
                            </>
                        )}

                        <TicketTierModal
                            isOpen={isTicketModalOpen}
                            onClose={() => {
                                setIsTicketModalOpen(false);
                                setEditingTicketTier(null);
                            }}
                            eventId={eventId}
                            existingTicketTier={editingTicketTier}
                            onSuccess={fetchTicketTiersList}
                        />

                    </div>
                )
            }

            {/* TAB CONTENT: DISCOUNTS */}
            {
                activeTab === 'discounts' && (
                    <DiscountTab eventId={eventId} />
                )
            }

            {/* TAB CONTENT: SPONSORS */}
            {
                activeTab === 'sponsors' && (
                    <SponsorTab eventId={eventId} />
                )
            }

            {/* TAB CONTENT: PUBLISHING */}
            {
                activeTab === 'publishing' && (
                    <PublishingTab
                        eventId={eventId}
                        eventStatus={event.status}
                        onStatusChange={handleStatusChange}
                    />
                )
            }

        </div >
    );
}