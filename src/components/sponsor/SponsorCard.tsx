'use client';

import React from 'react';
import {
  Building2,
  Globe,
  Trash2,
  Crown,
  Gem,
  Award,
  Medal,
} from 'lucide-react';
import { Sponsor } from '@/types/sponsor.types';

interface SponsorCardProps {
  sponsor: Sponsor;
  onDelete: (sponsor: Sponsor) => void;
}

const TIER_CONFIG: Record<
  string,
  {
    badge: string;
    accent: string;
    glow: string;
    icon: React.ReactNode;
  }
> = {
  PLATINUM: {
    badge:
      'bg-slate-100 text-slate-700 border-slate-200',
    accent: 'from-slate-400 to-slate-200',
    glow: 'hover:shadow-slate-200/80',
    icon: <Gem className="w-3 h-3 sm:w-3.5 sm:h-3.5" />,
  },
  GOLD: {
    badge:
      'bg-amber-50 text-amber-700 border-amber-200',
    accent: 'from-amber-500 to-yellow-300',
    glow: 'hover:shadow-amber-200/80',
    icon: <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />,
  },
  SILVER: {
    badge:
      'bg-gray-100 text-gray-700 border-gray-200',
    accent: 'from-gray-400 to-gray-200',
    glow: 'hover:shadow-gray-200/80',
    icon: <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5" />,
  },
  BRONZE: {
    badge:
      'bg-orange-50 text-orange-700 border-orange-200',
    accent: 'from-orange-500 to-orange-300',
    glow: 'hover:shadow-orange-200/80',
    icon: <Medal className="w-3 h-3 sm:w-3.5 sm:h-3.5" />,
  },
};

const DEFAULT_CONFIG = {
  badge:
    'bg-brand-50 text-brand-700 border-brand-100',
  accent: 'from-brand-500 to-brand-300',
  glow: 'hover:shadow-brand-200/80',
  icon: <Medal className="w-3 h-3 sm:w-3.5 sm:h-3.5" />,
};

export default function SponsorCard({
  sponsor,
  onDelete,
}: SponsorCardProps) {
  const tier =
    TIER_CONFIG[sponsor.sponsorTier?.toUpperCase()] ??
    DEFAULT_CONFIG;

  return (
    <div
      className={`
        relative overflow-hidden rounded-3xl
        bg-white
        border border-gray-200/80
        shadow-sm
        hover:shadow-xl
        ${tier.glow}
        hover:-translate-y-0.5
        transition-all duration-300
        group
        dark:border-gray-800 dark:bg-white/3
      `}
    >
      {/* Left Accent (color of the sponsor tier) */}
      <div
        className={`absolute left-0 top-0 h-full w-1.5 bg-linear-to-b ${tier.accent}`}
      />

      <div className="flex items-center gap-4 p-4 pl-5 sm:p-5 sm:pl-6">
        {/* Logo */}
        <div className="relative shrink-0">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 sm:h-20 sm:w-20 dark:bg-gray-900 dark:ring-white/10">
            {sponsor.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={sponsor.logoUrl}
                alt={sponsor.name}
                className="h-full w-full object-contain p-2"
              />
            ) : (
              <Building2 className="h-7 w-7 text-gray-300" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <h3 className="mb-1.5 truncate text-base font-bold text-gray-900 sm:text-lg dark:text-white">
            {sponsor.name}
          </h3>

          <div
            className={`
              mb-2.5 inline-flex items-center gap-1.5
              rounded-full border px-2.5 py-0.5
              text-[10px] font-bold tracking-wide sm:text-xs
              ${tier.badge}
            `}
          >
            {tier.icon}
            {sponsor.sponsorTier}
          </div>

          {sponsor.websiteUrl ? (
            <a
              href={sponsor.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex max-w-full items-center gap-1.5 text-xs text-gray-500 transition-colors hover:text-brand-600 sm:text-sm dark:text-gray-400 dark:hover:text-brand-300"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {sponsor.websiteUrl.replace(/^https?:\/\//, '')}
              </span>
            </a>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-gray-400 sm:text-sm">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">No website</span>
            </div>
          )}
        </div>

        {/* Delete */}
        <button
          onClick={() => onDelete(sponsor)}
          title="Delete sponsor"
          aria-label="Delete sponsor"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all duration-200 hover:scale-105 hover:border-red-200 hover:bg-red-50 hover:text-red-600 lg:opacity-0 lg:group-hover:opacity-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
