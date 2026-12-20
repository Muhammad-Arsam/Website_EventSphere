'use client';

import type { ReactNode } from 'react';
import { useAppRole } from '@/context/AccessContext';
import { StatusMessage } from '@/components/ecommerce/dashboardShared';

// Shows its content only to the organizer. Used by pages that only the organizer may open
// (for example Team Members). Everyone else sees a short message instead.
export default function OrganizerOnly({ children }: { children: ReactNode }) {
  const { isOrganizer } = useAppRole();

  if (!isOrganizer) {
    return (
      <StatusMessage
        variant="error"
        title="Organizer access only"
        text="Only the organizer of this workspace can open this page."
      />
    );
  }

  return <>{children}</>;
}
