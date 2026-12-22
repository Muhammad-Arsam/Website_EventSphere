'use client';

import Alert from '@/components/ui/alert/Alert';
import SecretForm from './parts/SecretForm';
import SetupGuide from './parts/SetupGuide';
import { usePaymentSettings } from './parts/usePaymentSettings';

export default function PaymentSettingsDashboard() {
  const { settings, loading, busy, notice, save, remove } = usePaymentSettings();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payment settings</h1>
      {notice && <Alert variant={notice.variant} title={notice.variant === 'success' ? 'Done' : 'Action failed'} message={notice.message} />}
      {loading && <p className="text-gray-500">Loading…</p>}
      {settings && (
        <>
          <p className="text-gray-600 dark:text-gray-300">
            {settings.configured ? `Safepay is connected (API key ${settings.apiKey}).` : 'Add your Safepay keys to publish paid events.'}
          </p>
          {settings.configured && !settings.hasWebhookSecret && (
            <Alert variant="warning" title="Webhook not set" message="Tickets can arrive late if the buyer closes the page." />
          )}
          <SetupGuide webhookUrl={settings.webhookUrl} />
          <SecretForm
            title="API keys"
            fields={[{ name: 'apiKey', label: 'API key' }, { name: 'secretKey', label: 'Secret key' }]}
            submitLabel="Save keys"
            busy={busy}
            onSubmit={(v) => save(v, 'Safepay keys saved.')}
          />
          {settings.configured && (
            <>
              <SecretForm
                title="Webhook"
                fields={[{ name: 'webhookSecret', label: 'Shared secret' }]}
                submitLabel="Save webhook secret"
                busy={busy}
                onSubmit={(v) => save(v, 'Webhook secret saved.')}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => window.confirm('Remove your Safepay keys?') && remove()}
                className="text-sm font-semibold text-red-600 disabled:opacity-50"
              >
                Remove keys
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
