'use client';

import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { KPI_GRADIENTS } from '@/components/ecommerce/dashboardTheme';
import { STATUS_DOT, type StatusTone } from '../paymentTheme';

interface Props {
  index: number; // for the color and the staggered entrance
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  tone: StatusTone;
  mono?: boolean; // for keys
}

// A status card that looks like the KPI cards of the other pages, but shows a short text instead of a number.
export default function StatusCard({ index, label, value, caption, icon: Icon, tone, mono = false }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={`group relative overflow-hidden rounded-3xl bg-linear-to-br p-5 text-white shadow-lg shadow-brand-950/20 ring-1 ring-white/10 transition-shadow hover:shadow-xl ${KPI_GRADIENTS[index % KPI_GRADIENTS.length]}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
        aria-hidden="true"
      />
      <Icon
        className="pointer-events-none absolute -bottom-5 -right-5 h-28 w-28 text-white/10 transition-transform duration-500 group-hover:scale-110"
        strokeWidth={1.2}
        aria-hidden="true"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold text-white/80">{label}</span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/20">
            <Icon className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-4 flex h-9 items-center gap-2.5">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT[tone]}`} aria-hidden="true" />
          <h3 className={`truncate font-bold leading-none tracking-tight ${mono ? 'font-mono text-lg' : 'text-2xl'}`} title={value}>
            {value}
          </h3>
        </div>

        <p className="mt-3 truncate text-sm text-white/65">{caption}</p>
      </div>
    </motion.div>
  );
}
