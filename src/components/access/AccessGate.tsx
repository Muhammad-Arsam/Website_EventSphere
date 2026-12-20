'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppRole } from '@/context/AccessContext';
import { isTeamMemberPathAllowed, TEAM_MEMBER_HOME } from '@/utils/appRole';
import AccessError from './AccessError';
import AccessSkeleton from './AccessSkeleton';

// Wraps the page content of the dashboard layout:
//   - waits until the user's role is known (so a team member never sees a flash of organizer pages)
//   - sends a team member who opens a page that is not for them (for example /dashboard,
//     /workspaces or /events/create) to their home page (Events Oversight)
// The sidebar and header are outside of this gate, so the menu and "Sign out" always work.
export default function AccessGate({ children }: { children: ReactNode }) {
  const { status, error, retry, isTeamMember } = useAppRole();
  const pathname = usePathname();
  const router = useRouter();

  const blocked = isTeamMember && !isTeamMemberPathAllowed(pathname);

  useEffect(() => {
    if (blocked) router.replace(TEAM_MEMBER_HOME);
  }, [blocked, router]);

  if (status === 'loading' || blocked) return <AccessSkeleton />;
  if (status === 'error') return <AccessError message={error} onRetry={retry} />;

  return <>{children}</>;
}
