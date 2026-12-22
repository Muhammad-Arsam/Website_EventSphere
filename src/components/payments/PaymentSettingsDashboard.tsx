'use client';

import { useState } from 'react';
import Link from 'next/link';
import { KeyRound, Plus, ShieldCheck, Webhook } from 'lucide-react';
import Alert from '@/components/ui/alert/Alert';
import { StatusMessage } from '@/components/ecommerce/dashboardShared';
import PaymentHero from './parts/PaymentHero';
import PaymentSkeleton from './parts/PaymentSkeleton';
import RemoveKeysCard from './parts/RemoveKeysCard';
import RemoveKeysModal from './parts/RemoveKeysModal';
import SecretForm from './parts/SecretForm';
import SetupGuide from './parts/SetupGuide';
import StatusCard from './parts/StatusCard';
import WebhookWarning from './parts/WebhookWarning';
import { usePaymentSettings } from './parts/usePaymentSettings';

const LINK_BUTTON =
  'inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600';

// The Payment Settings page (organizer only). The data and actions live in usePaymentSettings,
// the small pieces live in ./parts, and this file only puts them together.
export default function PaymentSettingsDashboard() {
  const { settings, loading, refreshing, error, noOrganization, busy, notice, reload, saveKeys, saveWebhook, remove } =
    usePaymentSettings();
  const [removeOpen, setRemoveOpen] = useState(false);

  if (loading) return <PaymentSkeleton />;

  // Nothing could be loaded yet
  if (!settings) {
    if (noOrganization) {
      return (
        <StatusMessage variant="empty" title="No organization found" text={error ?? ''}>
          <Link href="/create-organization" className={LINK_BUTTON}>
            <Plus className="h-4 w-4" /> Create organization
          </Link>
        </StatusMessage>
      );
    }
    return (
      <StatusMessage
        variant="error"
        title="Couldn't load payment settings"
        text={error ?? 'Something went wrong.'}
        onRetry={reload}
      />
    );
  }

  const { configured, hasWebhookSecret } = settings;

  // The window closes in every case: a success or an error toast tells what happened
  const handleRemove = async () => {
    await remove();
    setRemoveOpen(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <PaymentHero configured={configured} refreshing={refreshing} onReload={reload} />

      {/* A refresh failed, but the old data stays visible */}
      {error && <StatusMessage variant="error" title="Couldn't refresh payment settings" text={error} onRetry={reload} />}

      {configured && !hasWebhookSecret && <WebhookWarning />}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatusCard
          index={0}
          icon={ShieldCheck}
          label="Safepay account"
          value={configured ? 'Connected' : 'Not connected'}
          tone={configured ? 'ok' : 'warn'}
          caption={configured ? 'Paid events can be published' : 'Add your keys to publish paid events'}
        />
        <StatusCard
          index={1}
          icon={KeyRound}
          label="API key"
          value={settings.apiKey || 'Not added'}
          mono={Boolean(settings.apiKey)}
          tone={settings.apiKey ? 'ok' : 'idle'}
          caption="The secret key is never shown again"
        />
        <StatusCard
          index={2}
          icon={Webhook}
          label="Webhook"
          value={!configured ? 'Waiting for keys' : hasWebhookSecret ? 'Active' : 'Not set'}
          tone={!configured ? 'idle' : hasWebhookSecret ? 'ok' : 'warn'}
          caption={
            !configured
              ? 'Available after you save your keys'
              : hasWebhookSecret
                ? 'Payments are confirmed automatically'
                : 'Add the shared secret to finish the setup'
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <SetupGuide webhookUrl={settings.webhookUrl} configured={configured} hasWebhookSecret={hasWebhookSecret} />
        </div>

        <div className="space-y-6 xl:col-span-2">
          <SecretForm
            title="API keys"
            description="Paste the API key and secret key from your Safepay dashboard."
            icon={KeyRound}
            fields={[{ name: 'apiKey', label: 'API key' }, { name: 'secretKey', label: 'Secret key' }]}
            submitLabel={configured ? 'Update keys' : 'Save keys'}
            saving={busy === 'keys'}
            disabled={busy !== null}
            onSubmit={saveKeys}
          />

          {configured && (
            <>
              <SecretForm
                title="Webhook"
                description="Paste the shared secret from Safepay (Developers → Endpoints)."
                icon={Webhook}
                fields={[{ name: 'webhookSecret', label: 'Shared secret' }]}
                submitLabel={hasWebhookSecret ? 'Update webhook secret' : 'Save webhook secret'}
                saving={busy === 'webhook'}
                disabled={busy !== null}
                onSubmit={saveWebhook}
              />
              <RemoveKeysCard disabled={busy !== null} onRemove={() => setRemoveOpen(true)} />
            </>
          )}
        </div>
      </div>

      {removeOpen && (
        <RemoveKeysModal loading={busy === 'remove'} onConfirm={handleRemove} onClose={() => setRemoveOpen(false)} />
      )}

      {/* Toast (drawn on top of everything by the Alert itself) */}
      {notice && <Alert key={notice.id} variant={notice.variant} title={notice.title} message={notice.message} />}
    </div>
  );
}
