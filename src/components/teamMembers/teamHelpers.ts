// Small helper functions for the Team Members page (no React in here).
// A bad date or an unknown role never breaks the page: it shows a neutral label instead.

import type { AddMemberRequest, TeamMember } from '@/types/member.types';
import { AVATAR_GRADIENTS } from './teamTheme';
import type { MemberFormErrors, MemberFormField, MemberFormValues, SortKey } from './teamTypes';

/* ───────────── Lists, sorting, search ───────────── */

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name-asc', label: 'Name A to Z' },
  { value: 'name-desc', label: 'Name Z to A' },
];

// Members are shown as cards, so the page sizes fit 1, 2 and 3 columns
export const TEAM_PAGE_SIZES = [6, 12, 24, 48];
export const TEAM_DEFAULT_PAGE_SIZE = 12;

const DAY_MS = 86_400_000;

const toTime = (value?: string | null): number | null => {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
};

const startOfDay = (time: number): number => {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

export const filterMembers = (members: TeamMember[], query: string): TeamMember[] => {
  const text = query.trim().toLowerCase();
  if (!text) return members;
  return members.filter((m) =>
    [m.name, m.username, m.email, m.phoneNo].some((field) => (field ?? '').toLowerCase().includes(text))
  );
};

export const sortMembers = (members: TeamMember[], sort: SortKey): TeamMember[] => {
  const list = [...members];
  const byDate = (a: TeamMember, b: TeamMember) => (toTime(b.joinedAt) ?? 0) - (toTime(a.joinedAt) ?? 0);
  const byName = (a: TeamMember, b: TeamMember) => (a.name ?? '').localeCompare(b.name ?? '');

  if (sort === 'oldest') return list.sort((a, b) => -byDate(a, b));
  if (sort === 'name-asc') return list.sort(byName);
  if (sort === 'name-desc') return list.sort((a, b) => -byName(a, b));
  return list.sort(byDate);
};

/* ───────────── Numbers for the hero and the cards ───────────── */

export interface TeamCounts {
  total: number;
  thisMonth: number;
  lastSevenDays: number;
  monthLabel: string;
  latest: TeamMember | null;
}

export const getTeamCounts = (members: TeamMember[], now: number): TeamCounts => {
  const monthStart = new Date(now);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  let thisMonth = 0;
  let lastSevenDays = 0;
  let latest: TeamMember | null = null;
  let latestTime = -Infinity;

  for (const member of members) {
    const time = toTime(member.joinedAt);
    if (time === null) continue;
    if (time >= monthStart.getTime()) thisMonth += 1;
    if (now - time <= 7 * DAY_MS) lastSevenDays += 1;
    if (time > latestTime) {
      latestTime = time;
      latest = member;
    }
  }

  return {
    total: members.length,
    thisMonth,
    lastSevenDays,
    monthLabel: new Date(now).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    latest,
  };
};

/* ───────────── Labels ───────────── */

export const getRoleLabel = (role?: string | null): string => {
  if (!role) return 'Member';
  return role
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

export const getInitials = (name?: string | null, fallback?: string | null): string => {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return (fallback ?? '?').trim().charAt(0).toUpperCase() || '?';
  const first = words[0].charAt(0);
  const second = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return (first + second).toUpperCase();
};

export const getAvatarGradient = (seed: string): string => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
};

export const formatJoinDate = (value?: string | null): string => {
  const time = toTime(value);
  if (time === null) return 'Unknown date';
  return new Date(time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const isRecentlyJoined = (value: string | undefined, now: number): boolean => {
  const time = toTime(value);
  return time !== null && now - time <= 7 * DAY_MS;
};

export const getJoinedText = (value: string | undefined, now: number): string => {
  const time = toTime(value);
  if (time === null) return 'Join date unknown';

  const days = Math.round((startOfDay(now) - startOfDay(time)) / DAY_MS);
  if (days <= 0) return 'Joined today';
  if (days === 1) return 'Joined yesterday';
  if (days < 30) return `Joined ${days} days ago`;
  if (days < 365) {
    const months = Math.floor(days / 30);
    return `Joined ${months} ${months === 1 ? 'month' : 'months'} ago`;
  }
  const years = Math.floor(days / 365);
  return `Joined ${years} ${years === 1 ? 'year' : 'years'} ago`;
};

/* ───────────── The "Add team member" form ───────────── */

export const EMPTY_FORM: MemberFormValues = { name: '', username: '', email: '', phoneNo: '', cnic: '' };

const FORM_FIELDS: MemberFormField[] = ['name', 'username', 'email', 'phoneNo', 'cnic'];

// Phone and CNIC may be typed with spaces or dashes; only the digits are sent
const digitsOnly = (value: string) => value.replace(/[\s-]/g, '');

// Same rules as the sign-up form: phone = 11 digits, CNIC = 13 digits
export const validateMemberForm = (values: MemberFormValues): MemberFormErrors => {
  const errors: MemberFormErrors = {};

  const name = values.name.trim();
  if (!name) errors.name = 'Full name is required.';
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
  else if (name.length > 60) errors.name = 'Name must be 60 characters or less.';

  const username = values.username.trim();
  if (!username) errors.username = 'Username is required.';
  else if (!/^[A-Za-z0-9._-]{3,30}$/.test(username)) {
    errors.username = 'Use 3 to 30 letters, numbers, dots, dashes or underscores (no spaces).';
  }

  const email = values.email.trim();
  if (!email) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';

  const phone = digitsOnly(values.phoneNo);
  if (!phone) errors.phoneNo = 'Phone number is required.';
  else if (!/^\d{11}$/.test(phone)) errors.phoneNo = 'Phone number must be exactly 11 digits, for example 03001234567.';

  const cnic = digitsOnly(values.cnic);
  if (!cnic) errors.cnic = 'CNIC is required.';
  else if (!/^\d{13}$/.test(cnic)) errors.cnic = 'CNIC must be exactly 13 digits (dashes are fine).';

  return errors;
};

// Cleans the typed values before they are sent to the API
export const toAddMemberRequest = (values: MemberFormValues): AddMemberRequest => ({
  name: values.name.trim().replace(/\s+/g, ' '),
  username: values.username.trim(),
  email: values.email.trim().toLowerCase(),
  phoneNo: digitsOnly(values.phoneNo),
  cnic: digitsOnly(values.cnic),
});

// Keeps only the errors that belong to a field of our form
export const pickFormFieldErrors = (errors?: Record<string, string>): MemberFormErrors => {
  const result: MemberFormErrors = {};
  if (!errors) return result;
  for (const field of FORM_FIELDS) {
    if (errors[field]) result[field] = errors[field];
  }
  return result;
};

// When the backend only sends a sentence (for example "Username already exists"),
// this finds the one field the sentence talks about, so that field can be highlighted.
export const guessFieldFromMessage = (message: string): MemberFormField | null => {
  const text = message.toLowerCase();
  const found: MemberFormField[] = [];
  if (text.includes('username')) found.push('username');
  if (text.includes('email')) found.push('email');
  if (text.includes('cnic')) found.push('cnic');
  if (text.includes('phone')) found.push('phoneNo');
  return found.length === 1 ? found[0] : null;
};
