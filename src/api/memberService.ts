import API from '@/api/api.config';
import { getApiErrorMessage, getApiErrorStatus, getApiFieldErrors } from '@/utils/apiError';
import {
  TeamMember,
  AddMemberRequest,
  AddMemberResponse,
  ResetMemberPasswordResponse,
  DeleteMemberResponse,
} from '@/types/member.types';

// Error type for the member APIs. Keeps the HTTP status and the per-field validation errors
// (when the backend sends them), so a form can show each message under the right input.
export class MemberApiError extends Error {
  status?: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status?: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'MemberApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const toMemberError = (error: unknown, fallback: string): MemberApiError =>
  new MemberApiError(
    getApiErrorMessage(error, fallback),
    getApiErrorStatus(error),
    getApiFieldErrors(error)
  );

// All member APIs live under the organization: /api/organization/{organizationId}/members/...
const membersPath = (organizationId: string) =>
  `/api/organization/${organizationId}/members`;

export const memberService = {
  // POST /add-member
  // Creates a team member and returns a temporary password.
  addMember: async (organizationId: string, data: AddMemberRequest): Promise<AddMemberResponse> => {
    try {
      const response = await API.post<AddMemberResponse>(
        `${membersPath(organizationId)}/add-member`,
        data
      );
      return response.data;
    } catch (error) {
      throw toMemberError(error, 'Failed to add team member.');
    }
  },

  // GET /me
  // Returns the membership of the signed-in user in this organization (its `role` tells
  // if the user is the ORGANIZER or a TEAM_MEMBER).
  getMyMembership: async (organizationId: string): Promise<TeamMember> => {
    try {
      const response = await API.get<TeamMember>(`${membersPath(organizationId)}/me`);
      return response.data;
    } catch (error) {
      throw toMemberError(error, 'Failed to fetch your membership details.');
    }
  },

  // GET /list-members
  listMembers: async (organizationId: string): Promise<TeamMember[]> => {
    try {
      const response = await API.get<TeamMember[]>(`${membersPath(organizationId)}/list-members`);
      return response.data;
    } catch (error) {
      throw toMemberError(error, 'Failed to fetch team members.');
    }
  },

  // DELETE /delete-member/{memberId}
  deleteMember: async (organizationId: string, memberId: string): Promise<DeleteMemberResponse> => {
    try {
      const response = await API.delete<DeleteMemberResponse>(
        `${membersPath(organizationId)}/delete-member/${memberId}`
      );
      return response.data;
    } catch (error) {
      throw toMemberError(error, 'Failed to remove team member.');
    }
  },

  // POST /{memberId}/reset-password
  // Creates a new temporary password. The request has no body.
  resetPassword: async (organizationId: string, memberId: string): Promise<ResetMemberPasswordResponse> => {
    try {
      const response = await API.post<ResetMemberPasswordResponse>(
        `${membersPath(organizationId)}/${memberId}/reset-password`
      );
      return response.data;
    } catch (error) {
      throw toMemberError(error, 'Failed to reset the password.');
    }
  },
};
