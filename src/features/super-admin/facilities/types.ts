import type { BillingSettings } from "@/features/facility/billing/types";
import type { AccountSummary } from "@/features/accounts";
import type { FacilityRole } from "@/features/auth";
import type { ModuleKey } from "@/features/modules";
import type { DeploymentKey, PlanKey, Subscription } from "@/features/plans";

export type FacilityType =
  "hospital" | "medical_center" | "clinic" | "pharmacy" | "laboratory";

/**
 * The life of a facility:
 *   pending  -> registered, waiting for the super admin to activate it
 *   active   -> in use, staff can sign in
 *   suspended -> temporarily blocked (e.g. unpaid bill), can be reinstated
 *   closed   -> archived; can be restored, or deleted permanently
 */
export type FacilityStatus = "pending" | "active" | "suspended" | "closed";

/** The things a super admin can do to change a facility's status. */
export type FacilityAction =
  "activate" | "suspend" | "reinstate" | "close" | "restore";

// Plans and subscriptions belong to the shared plans feature.
export type { DeploymentKey, PlanKey, Subscription } from "@/features/plans";

/** A department, e.g. "opd". Its name is under department.<key> in the translations. */
export type DepartmentKey =
  | "opd"
  | "emergency"
  | "inpatient"
  | "maternity"
  | "paediatrics"
  | "surgery"
  | "laboratory"
  | "pharmacy"
  | "radiology"
  | "dental"
  | "eye"
  | "billing";

export interface FacilityAddress {
  street: string;
  city: string;
  region: string;
  country: string;
}

/** A hospital, clinic or other health facility using MediFlow. */
export interface Facility {
  id: string;
  name: string;
  /** The official registration / licence number. */
  registrationNumber: string;
  type: FacilityType;
  phone: string;
  email: string;
  address: FacilityAddress;
  /**
   * The facility's logo, shown on patient cards and printouts. "" = no logo yet
   * (its initials are shown instead). Set by the Facility Admin in Settings.
   */
  logoUrl: string;
  /**
   * Laboratory (BR-LAB-07): may the person who entered results also verify
   * them? false = a second person must verify (the default). Set in Settings.
   */
  labAllowsSelfVerification: boolean;
  /** Billing: currency, when cash patients pay, account limit (BR-BIL-10). Set in Settings. */
  billing: BillingSettings;
  status: FacilityStatus;
  modules: ModuleKey[];
  departments: DepartmentKey[];
  subscription: Subscription;
  /** ISO date, e.g. "2026-09-02T08:00:00.000Z" */
  createdAt: string;
  /** Worked out by the server from the facility's memberships: */
  adminName: string;
  adminEmail: string;
  staffCount: number;
}

/** A person who works at a facility (an account + their membership there). */
export interface FacilityMember {
  membershipId: string;
  accountId: string;
  fullName: string;
  email: string;
  role: FacilityRole;
  status: "active" | "inactive";
  joinedAt: string;
}

// A facility's Activity tab shows its entries from the audit log ("@/features/audit").

/* ---------- The "Register facility" form, one part per step ---------- */

export interface DetailsValues {
  name: string;
  registrationNumber: string;
  /** Empty until the user picks a type. */
  type: FacilityType | "";
  phone: string;
  email: string;
  street: string;
  city: string;
  region: string;
  country: string;
}

export interface AdminValues {
  /** "new" = create a new account, "existing" = reuse an account found by email. */
  mode: "new" | "existing";
  fullName: string;
  email: string;
  /** The account found by email (only in "existing" mode). */
  existingAccount: AccountSummary | null;
}

export interface ConfigurationValues {
  modules: ModuleKey[];
  departments: DepartmentKey[];
}

export interface PlanValues {
  plan: PlanKey;
  deployment: DeploymentKey;
  serverUrl: string;
}

export interface RegistrationForm {
  details: DetailsValues;
  admin: AdminValues;
  configuration: ConfigurationValues;
  plan: PlanValues;
}

/** What the server returns after registering a facility. */
export interface RegistrationResult {
  facility: Facility;
  /** true when a brand-new account was created for the administrator. */
  isNewAccount: boolean;
  /**
   * The new admin's first password. Only the mock API returns it;
   * a real server emails an invitation instead.
   */
  temporaryPassword?: string;
}
