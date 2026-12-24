import type { FacilityRole } from "@/features/auth";

/** One person on the facility's staff list. */
export interface StaffMember {
  membershipId: string;
  accountId: string;
  fullName: string;
  email: string;
  role: FacilityRole;
  /** "inactive" = no longer works here and can't sign in to this facility. */
  status: "active" | "inactive";
  joinedAt: string;
  /** `null` = never signed in. */
  lastSignInAt: string | null;
}

/** The staff list, with the plan's limit. */
export interface StaffList {
  members: StaffMember[];
  /** How many active staff the plan allows. `null` = no limit. */
  staffLimit: number | null;
}

/** What the facility admin fills in to add someone. */
export interface NewStaffValues {
  fullName: string;
  email: string;
  role: FacilityRole | "";
}

/** What the server returns after adding someone. */
export interface AddStaffResult {
  member: StaffMember;
  /** The first password of a NEW account (mock only). `null` when an existing account was linked. */
  temporaryPassword: string | null;
}
