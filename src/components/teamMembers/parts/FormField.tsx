import type { ChangeEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import Label from '@/components/form/Label';

interface Props {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  type?: 'text' | 'email' | 'tel';
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  maxLength?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string; // grid placement, for example "sm:col-span-2"
}

// A labeled input with an icon, a hint and an error message (used by the "Add team member" form)
export default function FormField({
  id, label, icon: Icon, value, onChange, placeholder, hint, error,
  type = 'text', inputMode, maxLength, disabled, autoFocus, className = '',
}: Props) {
  const messageId = `${id}-message`;

  return (
    <div className={className}>
      <Label htmlFor={id}>
        {label} <span className="text-error-500">*</span>
      </Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          name={id}
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          autoFocus={autoFocus}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={`h-11 w-full rounded-2xl border bg-white pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-hidden focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-gray-900 dark:text-white ${
            error
              ? 'border-error-500 focus:border-error-500 focus:ring-error-500/15'
              : 'border-gray-200 focus:border-brand-400 focus:ring-brand-500/15 dark:border-gray-700'
          }`}
        />
      </div>
      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-xs font-medium text-error-600 dark:text-error-400">{error}</p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
}
