// Roles and page access for the dashboard.
//
// Login gives ORGANIZER or ATTENDEE. For an organizer-side account, GET /members/me then says
// whether the user is the real ORGANIZER or a TEAM_MEMBER of that organization.
// The "effective" role used by the sidebar, header and pages is ORGANIZER, TEAM_MEMBER or ATTENDEE.
//
// NOTE: this only controls what the interface shows. The backend must still check permissions.

export type OrgRole = 'ORGANIZER' | 'TEAM_MEMBER';
export type AppRole = OrgRole | 'ATTENDEE';

// GET /members/me returns role "OWNER" for the organizer of the organization and "TEAM_MEMBER"
// for everyone else. Only "OWNER" is treated as the organizer. Anything else (including
// "TEAM_MEMBER" or a new role name the backend may add later) gets the smaller team member view,
// which is the safer choice.
export const normalizeOrgRole = (raw?: string | null): OrgRole =>
  (raw ?? '').trim().toUpperCase() === 'OWNER' ? 'ORGANIZER' : 'TEAM_MEMBER';

// Reads the role that was saved in the browser. The saved value is ALREADY an app role
// (the result of normalizeOrgRole), so it must not be converted again.
// Anything unknown counts as "not saved", so the dashboard asks /members/me again.
export const parseSavedOrgRole = (raw?: string | null): OrgRole | null => {
  const value = (raw ?? '').trim().toUpperCase();
  return value === 'ORGANIZER' || value === 'TEAM_MEMBER' ? value : null;
};

// The only pages a team member may open (exact paths: "/events" is allowed,
// "/events/create" and "/events/<id>" are not).
export const TEAM_MEMBER_PATHS = [
  '/events',
  '/check-in',
  '/demand-forecast',
  '/profile',
] as const;

// Where a team member lands after sign in, and where they are sent
// when they open a page that is not for them.
export const TEAM_MEMBER_HOME = '/events';

export const isTeamMemberPathAllowed = (pathname: string): boolean => {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return (TEAM_MEMBER_PATHS as readonly string[]).includes(path);
};
