/**
 * Every role in MediFlow.
 *  - super_admin:    works for MediFlow itself, manages all facilities (not tied to one facility)
 *  - facility_admin: manages one facility's staff and settings
 *  - the rest:       staff working inside one facility
 */
export type UserRole =
  | "super_admin"
  | "facility_admin"
  | "receptionist"
  | "nurse"
  | "doctor"
  | "lab_technician"
  | "pharmacist"
  | "cashier";

/** The roles a person can have inside a facility (everything except super admin). */
export type FacilityRole = Exclude<UserRole, "super_admin">;

/** The facility a user works in. */
export interface UserFacility {
  id: string;
  name: string;
}

/** The signed-in user. */
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  /** The user's facility. `null` for super admins, who work across all facilities. */
  facility: UserFacility | null;
}

/** What the user types into the login form. */
export interface LoginCredentials {
  email: string;
  password: string;
  /** true = stay signed in after the browser closes. */
  rememberMe: boolean;
}

/** What the server gives back after a successful login. */
export interface Session {
  user: User;
  token: string;
}
