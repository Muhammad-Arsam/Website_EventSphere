import type { Metadata } from 'next';
import PaymentSettingsDashboard from '@/components/payments/PaymentSettingsDashboard';

export const metadata: Metadata = { title: 'Payment Settings | EventSphere' };

export default function PaymentSettingsPage() {
  return <PaymentSettingsDashboard />;
}
