import { clearAllAssistantChats } from './assistantStorage';

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';
const ORG_ID_KEY = 'orgId';
const ROLE_KEY = 'role';
const ORG_ROLE_KEY = 'orgRole';

export const setToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
};

export const setRefreshToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  }
};

export const getRefreshToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }
  return null;
};

export const setOrgId = (id: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ORG_ID_KEY, id);
  }
};

export const getOrgId = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(ORG_ID_KEY);
  }
  return null;
};

export const setRole = (role: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ROLE_KEY, role);
  }
};

export const getRole = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(ROLE_KEY);
  }
  return null;
};

// The role of the user INSIDE the organization: "ORGANIZER" or "TEAM_MEMBER".
// (The login role above only says ORGANIZER or ATTENDEE. This one comes from GET /members/me.)
export const setOrgRole = (role: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ORG_ROLE_KEY, role);
  }
};

export const getOrgRole = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(ORG_ROLE_KEY);
  }
  return null;
};

export const removeOrgRole = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(ORG_ROLE_KEY);
  }
};

export const removeToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(ORG_ID_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(ORG_ROLE_KEY);
    clearAllAssistantChats(); // the assistant chats belong to the signed-in organizer
  }
};