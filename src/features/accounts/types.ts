import type { FacilityRole } from "@/features/auth";

/*
  How people and facilities are linked:

    UserAccount  -- one per person, shared by the whole platform (email + password)
         |
    TenantMembership -- "this account works at this facility, with this role"
         |
    Facility

  So one person (one account) can work at several facilities,
  with a different role at each.
*/

/** A person's login account. It belongs to the platform, not to one facility. */
export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  /** true only for MediFlow staff who manage all facilities. */
  isSuperAdmin: boolean;
  /** true = blocked by MediFlow: can't sign in anywhere until unlocked. */
  isLocked: boolean;
  /** When the person last signed in. `null` = never. */
  lastSignInAt: string | null;
  createdAt: string;
}

/** Links an account to a facility, with the role the person has there. */
export interface TenantMembership {
  id: string;
  accountId: string;
  facilityId: string;
  role: FacilityRole;
  /** "inactive" = the person no longer works at this facility. */
  status: "active" | "inactive";
  createdAt: string;
}

/** The short version of an account, e.g. when searching by email. */
export interface AccountSummary {
  id: string;
  fullName: string;
  email: string;
}
