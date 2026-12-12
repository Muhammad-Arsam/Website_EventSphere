'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Tag } from 'lucide-react';
import { discountService } from '@/api/discountService';
import { DiscountCode } from '@/types/discount.types';
import DiscountCodeList from '@/components/discount/DiscountCodeList';
import DiscountCodeModal from '@/components/discount/DiscountCodeModal';
import DeleteDiscountModal from '@/components/discount/DeleteDiscountModal';
import Alert from '@/components/ui/alert/Alert';
import { TabEmpty, TabHeader, TabSkeleton } from './eventTabShared';
import { useOnDataChanged } from '@/utils/dataSync';

interface DiscountTabProps {
  eventId: string;
}

export default function DiscountTab({ eventId }: DiscountTabProps) {
  const [discounts, setDiscounts]               = useState<DiscountCode[]>([]);
  const [isLoading, setIsLoading]               = useState(false);
  const [isModalOpen, setIsModalOpen]           = useState(false);
  const [editingDiscount, setEditingDiscount]   = useState<DiscountCode | null>(null);
  const [deletingDiscount, setDeletingDiscount] = useState<DiscountCode | null>(null);
  const [isDeleteOpen, setIsDeleteOpen]         = useState(false);
  const [alert, setAlert]                       = useState<{
    variant: 'success' | 'error'; title: string; message: string;
  } | null>(null);

  const showAlert = useCallback((variant: 'success' | 'error', title: string, message: string) => {
    setAlert({ variant, title, message });
    // Auto-clear after Alert's 3s timer
    setTimeout(() => setAlert(null), 3500);
  }, []);

  const fetchDiscounts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await discountService.getDiscounts(eventId);
      setDiscounts(data);
    } catch (err: any) {
      showAlert('error', 'Load Failed', err.message || 'Failed to load discount codes.');
    } finally {
      setIsLoading(false);
    }
  }, [eventId, showAlert]);

  useEffect(() => {
    fetchDiscounts();
  }, [fetchDiscounts]);

  // changed by the assistant: reload the codes quietly
  useOnDataChanged(async () => {
    try {
      setDiscounts(await discountService.getDiscounts(eventId));
    } catch {
      // keep the list that is shown
    }
  });

  const handleEdit = (discount: DiscountCode) => {
    setEditingDiscount(discount);
    setIsModalOpen(true);
  };

  const handleDeleteRequest = (discount: DiscountCode) => {
    setDeletingDiscount(discount);
    setIsDeleteOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingDiscount(null);
  };

  const handleDeleteClose = () => {
    setIsDeleteOpen(false);
    setDeletingDiscount(null);
  };

  // Summary stats
  const activeCount  = discounts.filter(d => d.status === 'ACTIVE').length;
  const expiredCount = discounts.filter(d => new Date(d.validUntil) < new Date()).length;
  const totalUsed    = discounts.reduce((sum, d) => sum + d.timesUsed, 0);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">

      {/* Alert toast */}
      {alert && (
        <div className="fixed top-6 right-6 z-99999 w-full max-w-sm drop-shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
        <Alert
          key={alert.title}
          variant={alert.variant}
          title={alert.title}
          message={alert.message}
        />
        </div>
      )}

      {/* Loading → Empty → Content */}
      {isLoading ? (
        <TabSkeleton rows={3} />

      ) : discounts.length === 0 ? (
        <TabEmpty
          icon={Tag}
          title="No discount codes yet"
          text="Create promo codes to offer discounts to your attendees. Set expiry dates and usage limits."
          actionLabel="Add Discount Code"
          onAction={() => {
            setEditingDiscount(null);
            setIsModalOpen(true);
          }}
        />

      ) : (
        <>
          <TabHeader
            title="Discount Codes"
            subtitle="Manage promo codes and their limits."
            count={discounts.length}
            actionLabel="Add Discount Code"
            onAction={() => {
              setEditingDiscount(null);
              setIsModalOpen(true);
            }}
          />

          {/* Quick summary (small chips, not big cards) */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Active', value: activeCount },
              { label: 'Expired', value: expiredCount },
              { label: 'Times used', value: totalUsed },
            ].map(({ label, value }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm text-gray-600 ring-1 ring-gray-200 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10"
              >
                <span className="font-bold tabular-nums text-brand-700 dark:text-brand-300">{value}</span>
                {label}
              </span>
            ))}
          </div>

          <DiscountCodeList
            eventId={eventId}
            discounts={discounts}
            onEdit={handleEdit}
            onDelete={handleDeleteRequest}
            onRefresh={fetchDiscounts}
            showAlert={showAlert}
          />
        </>
      )}

      {/* Add / Edit Modal */}
      <DiscountCodeModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        eventId={eventId}
        existingDiscount={editingDiscount}
        onSuccess={fetchDiscounts}
        showAlert={showAlert}
      />

      {/* Delete Confirmation Modal */}
      <DeleteDiscountModal
        isOpen={isDeleteOpen}
        onClose={handleDeleteClose}
        eventId={eventId}
        discount={deletingDiscount}
        onSuccess={fetchDiscounts}
        showAlert={showAlert}
      />
    </div>
  );
}