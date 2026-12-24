import type { FacilityRole } from "@/features/auth";
import type { StaffMember } from "../types";

/*
  The rules of staff management, in one place.
  Used by the screens (to hide what isn't allowed) AND by the mock API
  (which refuses it anyway, like a real server would).
*/

/** Active staff, i.e. the people who use one of the plan's staff accounts. */
export function countActive(members: StaffMember[]): number {
  return members.filter((member) => member.status === "active").length;
}

/** true when the plan has no room for one more active person. */
export function isAtStaffLimit(
  activeCount: number,
  staffLimit: number | null,
): boolean {
  return staffLimit !== null && activeCount >= staffLimit;
}

/**
 * Can the signed-in person change this member (role or status)?
 *   - Nobody changes their own role or status (so an admin can't lock themselves out).
 *   - Only someone with full access (a Facility Admin) can change another admin.
 */
export function canManageMember(
  member: StaffMember,
  callerAccountId: string,
  callerHasFullAccess: boolean,
): boolean {
  if (member.accountId === callerAccountId) return false;
  if (member.role === "facility_admin" && !callerHasFullAccess) return false;
  return true;
}

/** The roles the signed-in person may give. Only Facility Admins can make someone an admin. */
export function getAssignableRoles(
  roles: FacilityRole[],
  callerHasFullAccess: boolean,
): FacilityRole[] {
  return callerHasFullAccess
    ? roles
    : roles.filter((role) => role !== "facility_admin");
}
