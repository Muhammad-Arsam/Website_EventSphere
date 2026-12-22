import { useEffect, useState } from 'react';
import { paymentService } from '@/api/paymentService';
import { CheckoutStatus } from '@/types/payment.types';
import { clearAttempt } from '@/utils/checkoutAttempt';

export type Phase = 'checking' | 'done' | 'timeout' | 'error';

// Asks the backend every 2 s for up to 60 s. Only the backend decides the result.
export function usePaymentStatus(tracker: string | null) {
  const [result, setResult] = useState<CheckoutStatus | null>(null);
  const [phase, setPhase] = useState<Phase>('checking');

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const startedAt = Date.now();

    const poll = async () => {
      let failed = !tracker;
      if (tracker) {
        try {
          const data = await paymentService.getStatus(tracker);
          if (stopped) return;
          if (data.status !== 'PENDING') {
            if (data.status === 'SUCCESS') clearAttempt();
            setResult(data);
            setPhase('done');
            return;
          }
        } catch {
          failed = true;
        }
      }
      if (stopped) return;
      if (!tracker || Date.now() - startedAt >= 60_000) setPhase(failed ? 'error' : 'timeout');
      else timer = setTimeout(poll, 2000);
    };

    timer = setTimeout(poll, 0);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [tracker]);

  return { result, phase };
}
