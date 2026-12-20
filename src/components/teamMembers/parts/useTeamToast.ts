'use client';

import { useCallback, useState } from 'react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface TeamToastData {
  id: number; // a new id makes the toast show again, even with the same text
  variant: ToastVariant;
  title: string;
  message: string;
}

// The same toast idea as the Tickets and Announcement pages: set it, the Alert shows and hides itself.
export function useTeamToast() {
  const [toast, setToast] = useState<TeamToastData | null>(null);

  const showToast = useCallback((variant: ToastVariant, title: string, message: string) => {
    setToast({ id: Date.now(), variant, title, message });
  }, []);

  return { toast, showToast };
}
