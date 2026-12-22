'use client';

import { useSyncExternalStore } from 'react';
import { XCircle } from 'lucide-react';
import { readContext } from '@/utils/checkoutAttempt';
import PaymentShell from './PaymentShell';
import ResultCard from './parts/ResultCard';

const noSubscribe = () => () => {};

export default function PaymentCancelled() {
  const href = useSyncExternalStore(noSubscribe, () => readContext()?.returnPath ?? '/explore', () => '/explore');
  return (
    <PaymentShell>
      <ResultCard
        icon={<XCircle className="h-12 w-12 text-slate-500" />}
        title="Payment cancelled"
        message="No tickets were issued."
        href={href}
        linkLabel="Back to event"
      />
    </PaymentShell>
  );
}
