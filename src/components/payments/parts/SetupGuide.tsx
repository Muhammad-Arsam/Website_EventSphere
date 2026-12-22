import React, { useState } from 'react';

export default function SetupGuide({ webhookUrl }: { webhookUrl: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-600 dark:border-gray-800 dark:bg-white/3 dark:text-gray-300">
      <ol className="list-decimal space-y-2 pl-5">
        <li>
          Sign in to the{' '}
          <a className="text-brand-600 underline" href="https://sandbox.api.getsafepay.com/dashboard/login" target="_blank" rel="noreferrer">
            Safepay test dashboard
          </a>.
        </li>
        <li>Copy the API key and secret key, paste them below and save.</li>
        <li>Copy the webhook URL shown here.</li>
        <li>In Safepay, open Developers → Endpoints, add the URL and select payment.succeeded and payment.failed.</li>
        <li>Choose View shared secret, copy it, paste it below and save.</li>
      </ol>
      <p className="mt-4 break-all rounded-lg bg-gray-100 p-3 dark:bg-gray-800">{webhookUrl}</p>
      <button
        type="button"
        className="mt-2 font-semibold text-brand-600"
        onClick={() => navigator.clipboard.writeText(webhookUrl).then(() => setCopied(true))}
      >
        {copied ? 'Copied' : 'Copy webhook URL'}
      </button>
    </div>
  );
}
