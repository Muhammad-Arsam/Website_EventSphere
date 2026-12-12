import React, { useState } from 'react';
import { TicketTier } from '@/types/ticket.types';
import { Edit2, Trash2, Ticket, Users, ShoppingCart } from 'lucide-react';
import { ticketService } from '@/api/ticketService';
import DeleteTicketTierModal from './DeleteTicketTierModal';
import Alert from '@/components/ui/alert/Alert';
import TicketTierCard from './TicketTierCard';
import { ICON_BTN_DELETE, ICON_BTN_EDIT, PANEL } from '@/components/events/eventTabShared';

interface TicketTierListProps {
    eventId: string;
    ticketTiers: TicketTier[];
    onEdit: (ticketTier: TicketTier) => void;
    onRefresh: () => void;
}

interface AlertConfig {
    variant: "success" | "error" | "warning" | "info";
    title: string;
    message: string;
    id: number;
}

export default function TicketTierList({ eventId, ticketTiers, onEdit, onRefresh }: TicketTierListProps) {
    const [ticketTierToDelete, setTicketTierToDelete] = useState<TicketTier | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [toast, setToast] = useState<AlertConfig | null>(null);
    const [viewingTicketTierId, setViewingTicketTierId] = useState<string | null>(null);

    const confirmDelete = async () => {
        if (!ticketTierToDelete) return;
        setIsDeleting(true);
        try {
            await ticketService.deleteTicketTier(eventId, ticketTierToDelete.id);
            onRefresh();
            setTicketTierToDelete(null);
            setToast({
                variant: 'success',
                title: 'Deleted Successfully',
                message: 'The ticket tier has been removed.',
                id: Date.now()
            });
        } catch (error) {
            setTicketTierToDelete(null);
            setToast({
                variant: 'error',
                title: 'Deletion Failed',
                message: 'Could not delete the ticket tier. Please try again.',
                id: Date.now()
            });
        } finally {
            setIsDeleting(false);
        }
    };

    if (!ticketTiers || ticketTiers.length === 0) {
        return (
            <div className="rounded-3xl border border-dashed border-brand-200 bg-white/80 px-4 py-12 text-center dark:border-brand-500/30 dark:bg-white/3">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                    <Ticket className="h-6 w-6" />
                </div>
                <p className="font-semibold text-gray-700 dark:text-gray-200">No ticket tiers added yet.</p>
                <p className="mt-1 text-sm text-gray-500">Click &quot;Add Ticket Tier&quot; to start creating tickets for your event.</p>
            </div>
        );
    }

    const sortedTiers = [...ticketTiers].sort((a, b) => a.price - b.price);

    return (
        <>
            <div className="space-y-4">
                {sortedTiers.map((ticketTier) => {
                    const soldPercentage =
                        ticketTier.totalCapacity > 0
                            ? (ticketTier.quantitySold / ticketTier.totalCapacity) * 100
                            : 0;

                    const remainingTickets =
                        ticketTier.totalCapacity - ticketTier.quantitySold;

                    const isSoldOut =
                        ticketTier.quantitySold >= ticketTier.totalCapacity;

                    const isAlmostGone = !isSoldOut && soldPercentage >= 80;

                    return (
                        <div
                            key={ticketTier.id}
                            onClick={() => setViewingTicketTierId(ticketTier.id)}
                            className={`${PANEL} group relative flex cursor-pointer flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-950/10 sm:flex-row dark:hover:border-brand-500/30`}
                        >
                            {/* Main part */}
                            <div className="relative min-w-0 flex-1 p-4 sm:p-5">
                                <div className="absolute left-0 top-0 h-full w-1.5 bg-linear-to-b from-brand-500 to-brand-300" />

                                <div className="flex items-start gap-3 pl-2 sm:gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-brand-50 to-brand-100 text-brand-600 ring-1 ring-brand-100 sm:h-14 sm:w-14 dark:from-brand-500/20 dark:to-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30">
                                        <Ticket className="h-6 w-6 sm:h-7 sm:w-7" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h4 className="truncate text-base font-bold text-gray-900 transition-colors group-hover:text-brand-600 sm:text-lg dark:text-white dark:group-hover:text-brand-300">
                                                {ticketTier.tierName}
                                            </h4>
                                            {isSoldOut && (
                                                <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold text-red-600 ring-1 ring-red-100 sm:text-xs dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20">
                                                    SOLD OUT
                                                </span>
                                            )}
                                            {isAlmostGone && (
                                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-100 sm:text-xs dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20">
                                                    ALMOST GONE
                                                </span>
                                            )}
                                        </div>

                                        {/* Numbers */}
                                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Users className="h-4 w-4 text-brand-500" />
                                                Capacity <strong className="font-bold text-gray-900 dark:text-white">{ticketTier.totalCapacity}</strong>
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <ShoppingCart className="h-4 w-4 text-brand-500" />
                                                Sold <strong className="font-bold text-gray-900 dark:text-white">{ticketTier.quantitySold}</strong>
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <Ticket className="h-4 w-4 text-brand-500" />
                                                Left <strong className="font-bold text-gray-900 dark:text-white">{remainingTickets}</strong>
                                            </span>
                                        </div>

                                        {/* Progress */}
                                        <div className="mt-4">
                                            <div className="mb-1.5 flex justify-between text-[11px] font-medium text-gray-500 sm:text-xs">
                                                <span>Sales progress</span>
                                                <span className="font-bold text-gray-700 dark:text-gray-300">{Math.round(soldPercentage)}%</span>
                                            </div>
                                            <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                                                <div
                                                    className={`h-full rounded-full bg-linear-to-r transition-all duration-700 ${isSoldOut ? 'from-red-500 to-red-400' : 'from-brand-600 to-brand-400'}`}
                                                    style={{ width: `${Math.min(soldPercentage, 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Ticket stub: price + actions (dashed edge like a real ticket) */}
                            <div className="relative flex items-center justify-between gap-3 border-t border-dashed border-gray-200 bg-brand-25/70 px-5 py-4 sm:w-48 sm:flex-col sm:justify-center sm:border-l sm:border-t-0 dark:border-gray-700 dark:bg-white/3">
                                <span className="absolute -top-2.5 left-1/2 hidden h-5 w-5 -translate-x-1/2 rounded-full border border-gray-200 bg-gray-50 sm:block dark:border-gray-800 dark:bg-gray-950" aria-hidden="true" />
                                <span className="absolute -bottom-2.5 left-1/2 hidden h-5 w-5 -translate-x-1/2 rounded-full border border-gray-200 bg-gray-50 sm:block dark:border-gray-800 dark:bg-gray-950" aria-hidden="true" />

                                <div className="text-left sm:text-center">
                                    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">Price</p>
                                    <p className="whitespace-nowrap text-lg font-extrabold text-brand-700 sm:text-xl dark:text-brand-300">
                                        Rs. {ticketTier.price.toFixed(2)}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 transition-all duration-200 lg:opacity-0 lg:group-hover:opacity-100">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(ticketTier);
                                        }}
                                        className={ICON_BTN_EDIT}
                                        title="Edit Ticket Tier"
                                        aria-label="Edit ticket tier"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setTicketTierToDelete(ticketTier);
                                        }}
                                        className={ICON_BTN_DELETE}
                                        title="Delete Ticket Tier"
                                        aria-label="Delete ticket tier"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Detail View Modal */}
            <TicketTierCard
                isOpen={!!viewingTicketTierId}
                onClose={() => setViewingTicketTierId(null)}
                eventId={eventId}
                ticketTierId={viewingTicketTierId}
            />

            {/* Delete Confirmation Modal */}
            <DeleteTicketTierModal
                isOpen={!!ticketTierToDelete}
                onClose={() => !isDeleting && setTicketTierToDelete(null)}
                onConfirm={confirmDelete}
                title={ticketTierToDelete?.tierName || 'this ticket tier'}
                isLoading={isDeleting}
            />

            {/* Toast Alert */}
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