// Types used only by the Team Members page (same idea as checkin/checkinTypes.ts).

import type { MemberCredentialsResponse, TeamMember } from '@/types/member.types';

// The five fields of the "Add team member" form (all text, exactly what the user typed)
export interface MemberFormValues {
  name: string;
  username: string;
  email: string;
  phoneNo: string;
  cnic: string;
}

export type MemberFormField = keyof MemberFormValues;
export type MemberFormErrors = Partial<Record<MemberFormField, string>>;

// What the "login details" window shows: a member that was just added, or a new password after a reset
export interface CredentialsView {
  kind: 'added' | 'reset';
  data: MemberCredentialsResponse;
}

// A member waiting for the "Are you sure?" window
export interface ConfirmTarget {
  member: TeamMember;
  action: 'delete' | 'reset';
}

export type SortKey = 'newest' | 'oldest' | 'name-asc' | 'name-desc';
