'use client';

import Alert from '@/components/ui/alert/Alert';
import type { TeamToastData } from './useTeamToast';

// Toast in the top right corner (same wrapper as the Tickets and Announcement pages)
export default function TeamToast({ toast }: { toast: TeamToastData | null }) {
  if (!toast) return null;

  return (
    <div className="fixed top-6 right-6 z-99999 w-full max-w-sm drop-shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
      <Alert key={toast.id} variant={toast.variant} title={toast.title} message={toast.message} />
    </div>
  );
}
