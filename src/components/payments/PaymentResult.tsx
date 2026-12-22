'use client';

import { useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Clock, Loader2, XCircle } from 'lucide-react';
import StepSuccess from '@/components/checkout/StepSuccess';
import { readContext } from '@/utils/checkoutAttempt';
import PaymentShell from './PaymentShell';
import ResultCard from './parts/ResultCard';
import { usePaymentStatus } from './parts/usePaymentStatus';

const MESSAGES = {
  checking: ['Confirming your payment', 'This can take a few seconds.'],
  timeout: ["We're still confirming your payment", "Please don't pay again. Your tickets will be emailed."],
  error: ["We couldn't check your payment", "Please don't pay again yet. Refresh this page or check your email."],
  NEEDS_REFUND: ['Tickets could not be issued', "We received your payment but couldn't issue tickets. The organizer will refund you."],
  FAILED: ['Payment was not completed', 'No tickets were issued.'],
} as const;

const noSubscribe = () => () => {};

export default function PaymentResult() {
  const router = useRouter();
  const tracker = useSearchParams().get('tracker');
  const { result, phase } = usePaymentStatus(tracker);
  const isClient = useSyncExternalStore(noSubscribe, () => true, () => false);
  const context = isClient ? readContext() : null;
  const home = context?.returnPath ?? '/explore';

  if (result?.status === 'SUCCESS') {
    const saved = result.subtotal - result.totalPaid;
    return (
      <PaymentShell>
        <StepSuccess
          buyerName={context?.buyerName ?? ''}
          buyerEmail={context?.buyerEmail ?? 'your email address'}
          totalAmount={result.totalPaid}
          totalTickets={context?.totalTickets ?? 0}
          primaryColor={context?.primaryColor ?? '#12b76a'}
          secondaryColor={context?.secondaryColor ?? '#039855'}
          backendMessage={`Order ${result.orderReference}.${saved > 0 ? ` You saved Rs. ${saved.toLocaleString()}.` : ''}`}
          onClose={() => router.push(home)}
        />
      </PaymentShell>
    );
  }

  const key = result ? (result.status === 'NEEDS_REFUND' ? 'NEEDS_REFUND' : 'FAILED') : phase === 'done' ? 'error' : phase;
  const [title, message] = MESSAGES[key];
  const Icon = key === 'checking' ? Loader2 : key === 'timeout' ? Clock : key === 'FAILED' ? XCircle : AlertCircle;

  return (
    <PaymentShell>
      <ResultCard
        icon={<Icon className={`h-12 w-12 text-slate-500 ${key === 'checking' ? 'animate-spin' : ''}`} />}
        title={title}
        message={message}
        href={home}
        linkLabel="Back to event"
      />
    </PaymentShell>
  );
}
