import React from 'react';

export default function PaymentShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-xl">{children}</div>
    </main>
  );
}
