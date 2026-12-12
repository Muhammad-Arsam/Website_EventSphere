'use client';

import React, { useState } from 'react';
import {
  Tag, Calendar, Hash, Users, ToggleLeft, ToggleRight,
  Pencil, Trash2, Loader2,
} from 'lucide-react';
import { DiscountCode } from '@/types/discount.types';
import { discountService } from '@/api/discountService';

interface DiscountCodeCardProps {
  eventId: string;
  discount: DiscountCode;
  onEdit: (discount: DiscountCode) => void;
  onDelete: (discount: DiscountCode) => void;
  onRefresh: () => void;
  showAlert: (variant: 'success' | 'error', title: string, message: string) => void;
}

export default function DiscountCodeCard({
  eventId, discount, onEdit, onDelete, onRefresh, showAlert,
}: DiscountCodeCardProps) {
  const [isToggling, setIsToggling] = useState(false);

  const isActive = discount.status === 'ACTIVE';

  const validUntilFormatted = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(discount.validUntil));

  const isExpired = new Date(discount.validUntil) < new Date();
  const usagePercent = discount.maxUses > 0
    ? Math.min(100, Math.round((discount.timesUsed / discount.maxUses) * 100))
    : 0;

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      await discountService.toggleDiscountStatus(eventId, discount.id);
      showAlert('success', 'Status Updated', `Discount "${discount.code}" is now ${isActive ? 'inactive' : 'active'}.`);
      onRefresh();
    } catch (err: any) {
      showAlert('error', 'Toggle Failed', err.message || 'Failed to toggle discount status.');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div className="group relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-gray-200/80 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-950/10 sm:flex-row sm:items-center sm:p-5 dark:border-gray-800 dark:bg-white/3 dark:hover:border-brand-500/30">
      <div className={`absolute left-0 top-0 h-full w-1.5 bg-linear-to-b ${isExpired ? 'from-gray-300 to-gray-200' : isActive ? 'from-brand-500 to-brand-300' : 'from-amber-400 to-amber-300'}`} />

      {/* Left Side: Icon & Info */}
      <div className="flex min-w-0 flex-1 items-start gap-4 pl-2 sm:items-center">

        {/* Icon */}
        <div className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 sm:mt-0 sm:h-12 sm:w-12 ${isExpired ? 'bg-gray-100 text-gray-400 ring-gray-200 dark:bg-white/5 dark:ring-white/10' : 'bg-brand-50 text-brand-600 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30'}`}>
          <Tag className="h-5 w-5" />
        </div>

        {/* Main info */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="truncate rounded-lg border border-dashed border-brand-300 bg-brand-25 px-2.5 py-0.5 font-mono text-sm font-bold tracking-widest text-gray-900 sm:text-base dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-white">
              {discount.code}
            </span>
            {/* Status badge */}
            <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 sm:text-[11px] ${isExpired
                ? 'bg-gray-100 text-gray-500 ring-gray-200 dark:bg-white/5 dark:text-gray-400 dark:ring-white/10'
                : isActive
                  ? 'bg-brand-50 text-brand-700 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30'
                  : 'bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20'
              }`}>
              {isExpired ? 'Expired' : isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          {/* Meta row */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500 sm:text-sm dark:text-gray-400">
            <span className="flex items-center gap-1 font-bold text-brand-700 dark:text-brand-300">
              <Hash className="h-3.5 w-3.5" />
              {discount.discountValue}% off
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {discount.timesUsed} / {discount.maxUses} used
            </span>
            <span className={`flex items-center gap-1 ${isExpired ? 'text-red-500' : ''}`}>
              <Calendar className="h-3.5 w-3.5" />
              Until {validUntilFormatted}
            </span>
          </div>

          {/* Usage progress bar */}
          <div className="mt-3 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-700 ${usagePercent >= 100 ? 'bg-red-400' : usagePercent >= 75 ? 'bg-amber-400' : 'bg-brand-500'}`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
            <span className="shrink-0 text-[11px] font-semibold text-gray-500">{usagePercent}%</span>
          </div>
        </div>
      </div>

      {/* Actions (always visible on mobile, on hover for desktop) */}
      <div className="mt-1 flex shrink-0 items-center justify-end gap-2 border-t border-gray-100 pt-3 transition-opacity sm:mt-0 sm:border-none sm:pt-0 lg:opacity-0 lg:group-hover:opacity-100 dark:border-gray-800">

        {/* Toggle */}
        <button
          onClick={handleToggle}
          disabled={isToggling || isExpired}
          title={isActive ? 'Deactivate' : 'Activate'}
          aria-label={isActive ? 'Deactivate code' : 'Activate code'}
          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 ${isActive
              ? 'border-brand-200 bg-brand-50 text-brand-600 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300'
              : 'border-gray-200 bg-white text-gray-400 dark:border-gray-700 dark:bg-gray-900'
            }`}
        >
          {isToggling
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : isActive
              ? <ToggleRight className="h-5 w-5" />
              : <ToggleLeft className="h-5 w-5" />
          }
        </button>

        {/* Edit */}
        <button
          onClick={() => onEdit(discount)}
          title="Edit"
          aria-label="Edit code"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all hover:scale-105 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-brand-500/15"
        >
          <Pencil className="h-4 w-4" />
        </button>

        {/* Delete */}
        <button
          onClick={() => onDelete(discount)}
          title="Delete"
          aria-label="Delete code"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all hover:scale-105 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

    </div>
  );
}
