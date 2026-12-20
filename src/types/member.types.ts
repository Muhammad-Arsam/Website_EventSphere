// Types for the organization team-member APIs:
// /api/organization/{organizationId}/members/...
// Field names and types come from the OpenAPI spec and real responses.

export interface TeamMember {
  memberId: string;
  userId: string;
  name: string;
  username: string;
  email: string;
  phoneNo: string;
  role: string; // "OWNER" (the organizer) or "TEAM_MEMBER"
  joinedAt: string; // ISO date-time
}

// POST .../members/add-member
// The spec does not mark any field as optional, so all five are treated as required.
export interface AddMemberRequest {
  name: string;
  username: string;
  email: string;
  phoneNo: string;
  cnic: string;
}

// add-member and reset-password return the same shape.
// temporaryPassword is a secret: show it once, never save or log it.
export interface MemberCredentialsResponse {
  member: TeamMember;
  temporaryPassword: string;
  emailQueued: boolean; // false means the email was not queued, so the organizer must share the password
  message: string;
}

export type AddMemberResponse = MemberCredentialsResponse;
export type ResetMemberPasswordResponse = MemberCredentialsResponse;

// DELETE .../members/delete-member/{memberId}
// The spec only says "map of strings". The real response is { status, message }.
export interface DeleteMemberResponse {
  status: string;
  message: string;
}
