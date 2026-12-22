import React, { useState } from 'react';

interface Props {
  title: string;
  fields: { name: string; label: string }[];
  submitLabel: string;
  busy: boolean;
  onSubmit: (values: Record<string, string>) => Promise<boolean>;
}

// Secret inputs that are cleared after a successful save.
export default function SecretForm({ title, fields, submitLabel, busy, onSubmit }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const ready = fields.every((f) => values[f.name]?.trim());

  return (
    <form
      className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
      onSubmit={async (e) => {
        e.preventDefault();
        const trimmed = Object.fromEntries(fields.map((f) => [f.name, values[f.name].trim()]));
        if (await onSubmit(trimmed)) setValues({});
      }}
    >
      <h2 className="font-semibold text-gray-900 dark:text-white">{title}</h2>
      {fields.map((f) => (
        <label key={f.name} className="block text-sm text-gray-600 dark:text-gray-300">
          {f.label}
          <input
            type="password"
            autoComplete="new-password"
            value={values[f.name] ?? ''}
            onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700"
          />
        </label>
      ))}
      <button disabled={busy || !ready} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {submitLabel}
      </button>
    </form>
  );
}
