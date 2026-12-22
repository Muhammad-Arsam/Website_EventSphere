import { Suspense } from 'react';
import PaymentResult from '@/components/payments/PaymentResult';

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResult />
    </Suspense>
  );
}
