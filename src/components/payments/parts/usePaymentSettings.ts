import { useCallback, useEffect, useState } from 'react';
import { paymentService } from '@/api/paymentService';
import { organizationService } from '@/api/organizationService';
import { PaymentSettings, PaymentSettingsRequest } from '@/types/payment.types';

export type Notice = { variant: 'success' | 'error'; message: string } | null;
const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export function usePaymentSettings() {
  const [orgId, setOrgId] = useState('');
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    (async () => {
      try {
        const org = await organizationService.getMyOrganization();
        if (!org) throw new Error('Create your organization first.');
        setOrgId(org.id);
        setSettings(await paymentService.getSettings(org.id));
      } catch (e) {
        setNotice({ variant: 'error', message: message(e) });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const run = useCallback(async (action: () => Promise<PaymentSettings>, done: string) => {
    setBusy(true);
    setNotice(null);
    try {
      setSettings(await action());
      setNotice({ variant: 'success', message: done });
      return true;
    } catch (e) {
      setNotice({ variant: 'error', message: message(e) });
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const save = (body: PaymentSettingsRequest, done: string) => run(() => paymentService.saveSettings(orgId, body), done);
  const remove = () =>
    run(async () => {
      await paymentService.removeSettings(orgId);
      return paymentService.getSettings(orgId);
    }, 'Safepay keys removed.');

  return { settings, loading, busy, notice, save, remove };
}
