'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { memberService } from '@/api/memberService';
import { organizationService } from '@/api/organizationService';
import type { AddMemberRequest, MemberCredentialsResponse, TeamMember } from '@/types/member.types';
import { getOrgId, setOrgId } from '@/utils/token';
import { useTeamToast } from './useTeamToast';

const NO_ORGANIZATION = "We couldn't find an organization linked to your account. Please create one first.";

export type BusyAction = 'reset' | 'delete';
export interface BusyState {
  memberId: string;
  action: BusyAction;
}

const errorText = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

// All the data and actions of the Team Members page.
//   loading    = first load (skeleton)        refreshing = reloading while the old list stays visible
//   addMember  = throws on failure, so the form can show the error next to the right input
//   resetPassword / deleteMember = show their own toast, and throw so the caller knows it failed
export function useTeamMembers() {
  const { toast, showToast } = useTeamToast();

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noOrganization, setNoOrganization] = useState(false);
  const [loadedAt, setLoadedAt] = useState(() => Date.now());
  const [busy, setBusy] = useState<BusyState | null>(null);

  const requestId = useRef(0);
  const hasData = useRef(false);

  // The saved organization id. If it is missing, ask the API once and save it
  // (the same steps the Events page uses).
  const getOrganizationId = useCallback(async (): Promise<string | null> => {
    const saved = getOrgId();
    if (saved) return saved;

    const organization = await organizationService.getMyOrganization();
    if (!organization) return null;
    setOrgId(organization.id);
    return organization.id;
  }, []);

  const requireOrganizationId = useCallback(async (): Promise<string> => {
    const id = await getOrganizationId();
    if (!id) throw new Error(NO_ORGANIZATION);
    return id;
  }, [getOrganizationId]);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    if (hasData.current) setRefreshing(true);
    else setLoading(true);
    setError(null);
    setNoOrganization(false);

    try {
      const orgId = await getOrganizationId();
      if (id !== requestId.current) return;

      if (!orgId) {
        setNoOrganization(true);
        setError(NO_ORGANIZATION);
        return;
      }

      const data = await memberService.listMembers(orgId);
      if (id !== requestId.current) return;

      setOrganizationId(orgId);
      setMembers(Array.isArray(data) ? data : []);
      setLoadedAt(Date.now());
      hasData.current = true;
    } catch (err) {
      if (id !== requestId.current) return;
      console.error('Failed to fetch team members:', err);
      setError(errorText(err, 'Failed to load team members. Please try again.'));
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [getOrganizationId]);

  useEffect(() => {
    load();
  }, [load]);

  const addMember = useCallback(
    async (data: AddMemberRequest): Promise<MemberCredentialsResponse> => {
      const orgId = await requireOrganizationId();
      const result = await memberService.addMember(orgId, data);

      setMembers((prev) => [result.member, ...prev.filter((m) => m.memberId !== result.member.memberId)]);
      setLoadedAt(Date.now());
      showToast('success', 'Team member added', `${result.member.name} was added to your team.`);
      return result;
    },
    [requireOrganizationId, showToast]
  );

  const resetPassword = useCallback(
    async (member: TeamMember): Promise<MemberCredentialsResponse> => {
      setBusy({ memberId: member.memberId, action: 'reset' });
      try {
        const orgId = await requireOrganizationId();
        const result = await memberService.resetPassword(orgId, member.memberId);
        showToast('success', 'Password reset', `A new temporary password was created for ${member.name}.`);
        return result;
      } catch (err) {
        showToast('error', 'Could not reset password', errorText(err, 'Failed to reset the password.'));
        throw err;
      } finally {
        setBusy(null);
      }
    },
    [requireOrganizationId, showToast]
  );

  const deleteMember = useCallback(
    async (member: TeamMember): Promise<void> => {
      setBusy({ memberId: member.memberId, action: 'delete' });
      try {
        const orgId = await requireOrganizationId();
        await memberService.deleteMember(orgId, member.memberId);
        setMembers((prev) => prev.filter((m) => m.memberId !== member.memberId));
        showToast('success', 'Team member removed', `${member.name} was removed from your team.`);
      } catch (err) {
        showToast('error', 'Could not remove member', errorText(err, 'Failed to remove team member.'));
        throw err;
      } finally {
        setBusy(null);
      }
    },
    [requireOrganizationId, showToast]
  );

  return {
    members,
    organizationId,
    loading,
    refreshing,
    error,
    noOrganization,
    loadedAt,
    busy,
    toast,
    reload: load,
    addMember,
    resetPassword,
    deleteMember,
  };
}
