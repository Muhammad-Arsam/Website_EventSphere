'use client';

import React, { useState } from 'react';
import { Loader2, type LucideIcon } from 'lucide-react';
import PanelHeader from '@/components/ecommerce/parts/PanelHeader';
import PanelShell from '@/components/ecommerce/parts/PanelShell';
import { BUTTON_PRIMARY } from '../paymentTheme';
import SecretInput from './SecretInput';

interface Props {
  title: string;
  description: string;
  icon: LucideIcon;
  fields: { name: string; label: string }[];
  submitLabel: string;
  saving: boolean; // THIS form is saving (shows the spinner)
  disabled: boolean; // any action is running (blocks the form)
  onSubmit: (values: Record<string, string>) => Promise<boolean>;
}

// Secret inputs that are cleared after a successful save (the secret is never kept on screen).
export default function SecretForm({ title, description, icon: Icon, fields, submitLabel, saving, disabled, onSubmit }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const ready = fields.every((f) => values[f.name]?.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || disabled) return;
    const trimmed = Object.fromEntries(fields.map((f) => [f.name, values[f.name].trim()]));
    if (await onSubmit(trimmed)) setValues({});
  };

  return (
    <PanelShell tone="mint">
      <PanelHeader
        tone="mint"
        title={title}
        subtitle={description}
        right={
          <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-brand-600 ring-1 ring-brand-100 sm:flex dark:bg-white/10 dark:text-brand-300 dark:ring-white/10">
            <Icon className="h-5 w-5" />
          </span>
        }
      />
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {fields.map((f) => (
          <SecretInput
            key={f.name}
            id={`payment-${f.name}`}
            label={f.label}
            value={values[f.name] ?? ''}
            onChange={(v) => setValues((prev) => ({ ...prev, [f.name]: v }))}
            disabled={disabled}
          />
        ))}
        <button type="submit" disabled={disabled || !ready} className={`${BUTTON_PRIMARY} w-full sm:w-auto`}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? 'Saving…' : submitLabel}
        </button>
      </form>
    </PanelShell>
  );
}
