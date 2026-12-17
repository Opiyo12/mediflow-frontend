import type { FacilityRole } from "@/features/auth";
import type { FacilityStatus } from "@/features/super-admin/facilities";

/** One facility a person works at (or used to), and their role there. */
export interface Workplace {
  membershipId: string;
  facilityId: string;
  facilityName: string;
  facilityStatus: FacilityStatus;
  role: FacilityRole;
  /** "inactive" = the person no longer works at this facility. */
  status: "active" | "inactive";
  /** When the person started working there. */
  since: string;
}

/** A person with a MediFlow account, as shown on the Global Users pages. */
export interface GlobalUser {
  id: string;
  fullName: string;
  email: string;
  isSuperAdmin: boolean;
  isLocked: boolean;
  lastSignInAt: string | null;
  createdAt: string;
  /** Current workplaces first, then past ones. Empty for super admins. */
  workplaces: Workplace[];
}

/**
 * Can the person sign in?
 *   active    = yes
 *   locked    = no: MediFlow locked the account
 *   no_access = no: they don't work at any active facility
 */
export type UserStatus = "active" | "locked" | "no_access";
