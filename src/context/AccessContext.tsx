"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { memberService } from "@/api/memberService";
import { organizationService } from "@/api/organizationService";
import { useUserRole } from "@/hooks/useUserRole";
import { normalizeOrgRole, parseSavedOrgRole, type AppRole, type OrgRole } from "@/utils/appRole";
import { getOrgId, getOrgRole, setOrgId, setOrgRole } from "@/utils/token";

// Tells the whole dashboard who the user really is: ORGANIZER, TEAM_MEMBER or ATTENDEE.
//
//   login role ATTENDEE            -> ATTENDEE
//   login role ORGANIZER           -> GET /members/me says ORGANIZER or TEAM_MEMBER
//
// The answer of /members/me is saved in the browser (key "orgRole", also saved at sign in),
// so it is asked only once. An organizer who signed in before this feature existed has no
// saved answer yet, so it is asked the first time the dashboard opens.
//
// This only controls what the interface shows. The backend must still check permissions.

export type AccessStatus = "loading" | "ready" | "error";

type AccessContextType = {
  /** The effective role. `null` while it is still loading or when nobody is signed in. */
  role: AppRole | null;
  status: AccessStatus;
  isReady: boolean;
  error: string | null;
  isOrganizer: boolean;
  isTeamMember: boolean;
  isAttendee: boolean;
  /** Ask the API again after an error. */
  retry: () => void;
};

const AccessContext = createContext<AccessContextType | undefined>(undefined);

export const useAppRole = () => {
  const context = useContext(AccessContext);
  if (!context) {
    throw new Error("useAppRole must be used within an AccessProvider");
  }
  return context;
};

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

export const AccessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { role: loginRole, isReady } = useUserRole();
  const savedOrgRole = useSyncExternalStore(subscribe, getOrgRole, () => null);

  // The answer found in this visit (it is used even if it could not be saved)
  const [foundRole, setFoundRole] = useState<OrgRole | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const login = (loginRole ?? "").toUpperCase();
  const orgRole: OrgRole | null = foundRole ?? parseSavedOrgRole(savedOrgRole);
  const needsLookup = isReady && login === "ORGANIZER" && !orgRole;

  useEffect(() => {
    if (!needsLookup) return;
    let cancelled = false;

    const lookup = async () => {
      try {
        // 1) the organization id (saved at sign in; if it is missing, ask the API once)
        let organizationId = getOrgId();
        if (!organizationId) {
          const organization = await organizationService.getMyOrganization();
          if (cancelled) return;
          if (!organization) {
            // An organizer who has not created an organization yet: nothing to check
            setFoundRole("ORGANIZER");
            return;
          }
          organizationId = organization.id;
          setOrgId(organization.id);
        }

        // 2) the role inside that organization
        const member = await memberService.getMyMembership(organizationId);
        if (cancelled) return;
        const role = normalizeOrgRole(member.role);
        setOrgRole(role);
        setFoundRole(role);
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to check the organization role:", err);
        setLookupError(
          err instanceof Error && err.message ? err.message : "We could not check your access."
        );
      }
    };

    lookup();
    return () => {
      cancelled = true;
    };
  }, [needsLookup, attempt]);

  const retry = useCallback(() => {
    setLookupError(null);
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo<AccessContextType>(() => {
    let role: AppRole | null = null;
    if (isReady) {
      if (login === "ATTENDEE") role = "ATTENDEE";
      else if (login === "TEAM_MEMBER") role = "TEAM_MEMBER";
      else if (login === "ORGANIZER") role = orgRole;
    }

    const status: AccessStatus = !isReady
      ? "loading"
      : needsLookup
        ? lookupError
          ? "error"
          : "loading"
        : "ready";

    return {
      role,
      status,
      isReady: status === "ready",
      error: status === "error" ? lookupError : null,
      isOrganizer: role === "ORGANIZER",
      isTeamMember: role === "TEAM_MEMBER",
      isAttendee: role === "ATTENDEE",
      retry,
    };
  }, [isReady, login, orgRole, needsLookup, lookupError, retry]);

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
};
