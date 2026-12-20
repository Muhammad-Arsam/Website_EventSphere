'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '@/utils/clipboard';

interface Props {
  text: string;
  label: string; // for example "Copy password"
  className?: string;
  compact?: boolean; // icon only
}

// A copy button that shows "Copied" for two seconds
export default function CopyButton({ text, label, className = '', compact = false }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    setState(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  };

  const text2 = state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : label;

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
        state === 'copied'
          ? 'bg-brand-500 text-white'
          : 'border border-gray-200 bg-white text-gray-700 hover:border-brand-300 hover:text-brand-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-brand-500/50 dark:hover:text-brand-300'
      } ${compact ? 'h-9 w-9' : 'px-4 py-2.5'} ${className}`}
    >
      {state === 'copied' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {!compact && <span>{text2}</span>}
    </button>
  );
}
