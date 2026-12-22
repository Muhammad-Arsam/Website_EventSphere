'use client';

import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import PanelHeader from '@/components/ecommerce/parts/PanelHeader';
import PanelShell from '@/components/ecommerce/parts/PanelShell';
import { copyToClipboard } from '@/utils/clipboard';

interface Props {
  webhookUrl: string;
  configured: boolean; // keys are saved
  hasWebhookSecret: boolean; // webhook secret is saved
}

interface Step {
  text: ReactNode;
  extra?: ReactNode;
  done: boolean;
}

const SAFEPAY_DASHBOARD = 'https://sandbox.api.getsafepay.com/dashboard/login';

// Step by step guide on a deep green card. Steps turn into green ticks when they are finished.
export default function SetupGuide({ webhookUrl, configured, hasWebhookSecret }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyUrl = async () => {
    if (!(await copyToClipboard(webhookUrl))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const steps: Step[] = [
    {
      done: configured,
      text: (
        <>
          Sign in to the{' '}
          <a
            href={SAFEPAY_DASHBOARD}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-brand-200 underline underline-offset-4 hover:text-white"
          >
            Safepay test dashboard <ExternalLink className="h-3.5 w-3.5" />
          </a>
          .
        </>
      ),
    },
    { done: configured, text: 'Copy the API key and secret key, paste them into the API keys form and save.' },
    {
      done: hasWebhookSecret,
      text: 'Copy the webhook URL shown here.',
      extra: (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <p className="min-w-0 flex-1 break-all rounded-xl bg-black/25 px-3 py-2.5 font-mono text-xs text-white/90 ring-1 ring-white/10">
            {webhookUrl}
          </p>
          <button
            type="button"
            onClick={copyUrl}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              copied ? 'bg-brand-300 text-brand-950' : 'bg-white/15 text-white ring-1 ring-white/20 hover:bg-white/25'
            }`}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy URL'}
          </button>
        </div>
      ),
    },
    {
      done: hasWebhookSecret,
      text: 'In Safepay, open Developers → Endpoints, add the URL and select payment.succeeded and payment.failed.',
    },
    {
      done: hasWebhookSecret,
      text: 'Choose View shared secret, copy it and paste it into the Webhook form (it appears after you save your keys).',
    },
  ];

  return (
    <PanelShell tone="forest">
      <PanelHeader tone="forest" title="Connect Safepay" subtitle="Five short steps. It takes about five minutes." />

      <ol className="relative space-y-5">
        {steps.map((step, i) => (
          <li key={i} className="relative flex gap-4">
            {/* line between the steps */}
            {i < steps.length - 1 && (
              <span className="absolute left-4 top-9 -bottom-5 w-px bg-white/15" aria-hidden="true" />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                step.done ? 'bg-brand-300 text-brand-950' : 'bg-white/10 text-white ring-1 ring-white/25'
              }`}
              aria-label={step.done ? `Step ${i + 1} done` : `Step ${i + 1}`}
            >
              {step.done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <div className="min-w-0 flex-1 pt-1 text-sm leading-relaxed text-white/85">
              {step.text}
              {step.extra}
            </div>
          </li>
        ))}
      </ol>
    </PanelShell>
  );
}
