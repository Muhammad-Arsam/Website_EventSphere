import { useCallback, useEffect, useRef, useState } from 'react';
import { paymentService } from '@/api/paymentService';
import { organizationService } from '@/api/organizationService';
import { PaymentSettings, PaymentSettingsRequest } from '@/types/payment.types';
import { getOrgId, setOrgId } from '@/utils/token';

// One toast message. A new id makes the toast show again, even with the same text.
export type Notice = { id: number; variant: 'success' | 'error'; title: string; message: string } | null;

// Which action is running (so only its button shows a spinner)
export type BusyAction = 'keys' | 'webhook' | 'remove';

const NO_ORGANIZATION = 'Create your organization first, then come back to add your Safepay keys.';
const messageOf = (e: unknown, fallback = 'Something went wrong.') =>
  e instanceof Error && e.message ? e.message : fallback;

// All the data and actions of the Payment Settings page.
//   loading    = first load (skeleton)        refreshing = reloading while the old data stays visible
export function usePaymentSettings() {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noOrganization, setNoOrganization] = useState(false);
  const [busy, setBusy] = useState<BusyAction | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const orgIdRef = useRef<string | null>(null);
  const hasData = useRef(false);
  const requestId = useRef(0);

  // The saved organization id. If it is missing, ask the API once and save it.
  const getOrganizationId = useCallback(async (): Promise<string | null> => {
    const saved = getOrgId();
    if (saved) return saved;
    const org = await organizationService.getMyOrganization();
    if (!org) return null;
    setOrgId(org.id);
    return org.id;
  }, []);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    if (hasData.current) setRefreshing(true);
    else setLoading(true);
    setError(null);
    setNoOrganization(false);

    try {
      const orgId = await getOrganizationId();
      if (id !== requestId.current) return;
      if (!orgId) {
        setNoOrganization(true);
        setError(NO_ORGANIZATION);
        return;
      }
      orgIdRef.current = orgId;
      const data = await paymentService.getSettings(orgId);
      if (id !== requestId.current) return;
      setSettings(data);
      hasData.current = true;
    } catch (e) {
      if (id !== requestId.current) return;
      console.error('Failed to load payment settings:', e);
      setError(messageOf(e, 'Could not load payment settings.'));
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [getOrganizationId]);

  useEffect(() => {
    load();
  }, [load]);

  // Runs one change, then shows a success or an error toast
  const run = useCallback(
    async (
      action: BusyAction,
      work: (orgId: string) => Promise<PaymentSettings>,
      success: { title: string; message: string },
      failTitle: string
    ): Promise<boolean> => {
      const orgId = orgIdRef.current;
      if (!orgId) {
        setNotice({ id: Date.now(), variant: 'error', title: failTitle, message: NO_ORGANIZATION });
        return false;
      }
      setBusy(action);
      try {
        setSettings(await work(orgId));
        setNotice({ id: Date.now(), variant: 'success', ...success });
        return true;
      } catch (e) {
        setNotice({ id: Date.now(), variant: 'error', title: failTitle, message: messageOf(e) });
        return false;
      } finally {
        setBusy(null);
      }
    },
    []
  );

  const saveKeys = (body: PaymentSettingsRequest) =>
    run(
      'keys',
      (orgId) => paymentService.saveSettings(orgId, body),
      { title: 'Keys saved', message: 'Your Safepay keys were saved.' },
      'Could not save keys'
    );

  const saveWebhook = (body: PaymentSettingsRequest) =>
    run(
      'webhook',
      (orgId) => paymentService.saveSettings(orgId, body),
      { title: 'Webhook secret saved', message: 'Payments will now be confirmed even if the buyer closes the page.' },
      'Could not save the webhook secret'
    );

  // After removing, the settings are loaded again from the backend
  const remove = () =>
    run(
      'remove',
      async (orgId) => {
        await paymentService.removeSettings(orgId);
        return paymentService.getSettings(orgId);
      },
      { title: 'Keys removed', message: 'Your Safepay keys were removed.' },
      'Could not remove keys'
    );

  return { settings, loading, refreshing, error, noOrganization, busy, notice, reload: load, saveKeys, saveWebhook, remove };
}
