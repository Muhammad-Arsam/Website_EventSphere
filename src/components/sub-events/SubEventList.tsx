import React, { useState } from 'react';
import { SubEvent } from '@/types/event.types';
import { Edit2, Trash2, Clock, Image as ImageIcon, MapPin, Users, ListTodo } from 'lucide-react';
import { eventService } from '@/api/eventService';
import DeleteSubEventModal from '@/components/sub-events/DeleteSubEventModal';
import Alert from '@/components/ui/alert/Alert';
import SubEventCard from './SubEventCard';
import { ICON_BTN_DELETE, ICON_BTN_EDIT, PANEL } from '@/components/events/eventTabShared';

interface SubEventListProps {
    eventId: string;
    subEvents: SubEvent[];
    onEdit: (subEvent: SubEvent) => void;
    onRefresh: () => void;
}

interface AlertConfig {
    variant: "success" | "error" | "warning" | "info";
    title: string;
    message: string;
    id: number;
}

export default function SubEventList({ eventId, subEvents, onEdit, onRefresh }: SubEventListProps) {
    const [subEventToDelete, setSubEventToDelete] = useState<SubEvent | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [toast, setToast] = useState<AlertConfig | null>(null);
    const [viewingSubEventId, setViewingSubEventId] = useState<string | null>(null);

    const confirmDelete = async () => {
        if (!subEventToDelete) return;

        setIsDeleting(true);
        try {
            await eventService.deleteSubEvent(eventId, subEventToDelete.id);
            onRefresh();
            setSubEventToDelete(null);

            setToast({
                variant: 'success',
                title: 'Deleted Successfully',
                message: 'The agenda item has been removed.',
                id: Date.now()
            });
        } catch (error) {
            setSubEventToDelete(null);

            setToast({
                variant: 'error',
                title: 'Deletion Failed',
                message: 'Could not delete the sub-event. Please try again.',
                id: Date.now()
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const formatTimeRange = (start: string, end: string) => {
        const timeOptions: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
        const startTime = new Intl.DateTimeFormat('en-US', timeOptions).format(new Date(start));
        const endTime = new Intl.DateTimeFormat('en-US', timeOptions).format(new Date(end));
        return `${startTime} - ${endTime}`;
    };

    const formatStartTime = (value: string) =>
        new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(value));

    const formatDay = (value: string) =>
        new Intl.DateTimeFormat('en-US', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(value));

    if (!subEvents || subEvents.length === 0) {
        return (
            <div className="rounded-3xl border border-dashed border-brand-200 bg-white/80 px-4 py-12 text-center dark:border-brand-500/30 dark:bg-white/3">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                    <ListTodo className="h-6 w-6" />
                </div>
                <p className="font-semibold text-gray-700 dark:text-gray-200">No sub-events added yet.</p>
                <p className="mt-1 text-sm text-gray-500">Click &quot;Add Sub-Event&quot; to start building your agenda.</p>
            </div>
        );
    }

    const sortedEvents = [...subEvents].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    return (
        <>
            <div className="relative space-y-4">
                {/* Vertical timeline line (desktop) */}
                <div className="pointer-events-none absolute bottom-6 left-[6.1rem] top-6 hidden w-px bg-linear-to-b from-brand-200 via-brand-300/60 to-transparent sm:block dark:from-brand-500/40 dark:via-brand-500/20" aria-hidden="true" />

                {sortedEvents.map((subEvent) => (
                    <div key={subEvent.id} className="flex flex-col gap-3 sm:flex-row sm:gap-5">
                        {/* Time column */}
                        <div className="flex shrink-0 items-center gap-3 sm:w-[4.5rem] sm:flex-col sm:items-end sm:gap-0.5 sm:pt-5 sm:text-right">
                            <span className="text-sm font-bold tabular-nums text-gray-900 dark:text-white">{formatStartTime(subEvent.startTime)}</span>
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-900 dark:text-gray-400">{formatDay(subEvent.startTime)}</span>
                        </div>

                        {/* Timeline dot */}
                        <div className="relative z-10 hidden w-3 shrink-0 sm:block">
                            <span className="absolute left-0 top-6 h-3 w-3 rounded-full border-2 border-brand-500 bg-white shadow-[0_0_0_4px_rgba(47,160,132,0.15)] dark:bg-gray-900" />
                        </div>

                        {/* Card */}
                        <div
                            onClick={() => setViewingSubEventId(subEvent.id)}
                            className={`${PANEL} group relative min-w-0 flex-1 cursor-pointer overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-950/10 sm:p-5 dark:hover:border-brand-500/30`}
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
                                {/* Image */}
                                <div className="shrink-0">
                                    <div className="h-16 w-16 overflow-hidden rounded-2xl bg-brand-25 ring-1 ring-brand-100 sm:h-24 sm:w-24 dark:bg-white/5 dark:ring-white/10">
                                        {subEvent.imageUrl ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={subEvent.imageUrl}
                                                alt={subEvent.title}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-brand-300">
                                                <ImageIcon className="h-6 w-6 sm:h-8 sm:w-8" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:flex-wrap sm:gap-4">
                                        <h4 className="pr-20 text-base font-bold text-gray-900 transition-colors group-hover:text-brand-600 sm:pr-0 sm:text-lg dark:text-white dark:group-hover:text-brand-300">
                                            {subEvent.title}
                                        </h4>

                                        <div className="flex h-fit w-fit items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-100 sm:text-sm dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30">
                                            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                            {formatTimeRange(subEvent.startTime, subEvent.endTime)}
                                        </div>
                                    </div>

                                    {(subEvent.roomOrLocation || subEvent.capacityLimit) && (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {subEvent.roomOrLocation && (
                                                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 ring-1 ring-gray-200 sm:text-sm dark:bg-white/5 dark:text-gray-300 dark:ring-white/10">
                                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                                                    <span className="truncate">{subEvent.roomOrLocation}</span>
                                                </span>
                                            )}
                                            {subEvent.capacityLimit && (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 ring-1 ring-gray-200 sm:text-sm dark:bg-white/5 dark:text-gray-300 dark:ring-white/10">
                                                    <Users className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                                                    {subEvent.capacityLimit} Attendees
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {subEvent.description && (
                                        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-gray-600 sm:text-sm dark:text-gray-400">
                                            {subEvent.description}
                                        </p>
                                    )}
                                </div>

                                {/* Actions (always visible on mobile, on hover for desktop) */}
                                <div className="absolute right-3 top-3 flex flex-row gap-2 transition-all duration-200 sm:relative sm:right-auto sm:top-auto sm:flex-col lg:opacity-0 lg:group-hover:opacity-100">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(subEvent);
                                        }}
                                        className={ICON_BTN_EDIT}
                                        title="Edit Sub Event"
                                        aria-label="Edit sub-event"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSubEventToDelete(subEvent);
                                        }}
                                        className={ICON_BTN_DELETE}
                                        title="Delete Sub Event"
                                        aria-label="Delete sub-event"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Render the Details Modal */}
            <SubEventCard
                isOpen={!!viewingSubEventId}
                onClose={() => setViewingSubEventId(null)}
                subEventId={viewingSubEventId}
            />

            {/* Render the Delete Confirmation Modal */}
            <DeleteSubEventModal
                isOpen={!!subEventToDelete}
                onClose={() => !isDeleting && setSubEventToDelete(null)}
                onConfirm={confirmDelete}
                title={subEventToDelete?.title || 'this item'}
                isLoading={isDeleting}
            />

            {/* Render the Toast Alert */}
            {toast && (
                <div className="fixed top-6 right-6 z-99999 w-full max-w-sm drop-shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
                    <Alert
                        key={toast.id}
                        variant={toast.variant}
                        title={toast.title}
                        message={toast.message}
                    />
                </div>
            )}
        </>
    );
}