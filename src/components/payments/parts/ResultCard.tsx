import React from 'react';
import Link from 'next/link';

interface Props {
  icon: React.ReactNode;
  title: string;
  message: string;
  href: string;
  linkLabel: string;
}

export default function ResultCard({ icon, title, message, href, linkLabel }: Props) {
  return (
    <div role="status" className="px-6 py-10 text-center">
      <div className="mb-4 flex justify-center">{icon}</div>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-slate-600">{message}</p>
      <Link href={href} className="mt-6 inline-block rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white hover:bg-brand-600">
        {linkLabel}
      </Link>
    </div>
  );
}
