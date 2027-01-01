import type { BillingSettings } from "@/features/facility/billing/types";
import type { FacilityRole } from "@/features/auth";
import type { ModuleKey } from "@/features/modules";
import type { Plan, Subscription } from "@/features/plans";
import type { Permission } from "@/features/roles";

/*
  Everything the facility side needs to know about "where am I, and what may I do?".
  Loaded once when a facility user opens the app (see FacilityLayout).
*/
export interface Workspace {
  facility: {
    id: string;
    name: string;
    /** Printed on patient cards. */
    phone: string;
    email: string;
    /** "" = no logo: its initials are shown instead. */
    logoUrl: string;
    /** Where the facility is: new patients' address starts with its town and country. */
    address: { city: string; region: string; country: string };
    plan: Plan;
    subscription: Subscription;
    /** People working at the facility now (active staff accounts). */
    staffCount: number;
    /** Laboratory: may the person who entered results verify them too? (BR-LAB-07) */
    labAllowsSelfVerification: boolean;
    /** Billing: currency, payment rule, account limit (BR-BIL-10). */
    billing: BillingSettings;
  };
  /**
   * The modules this facility can use: chosen for it, switched on for
   * the platform and included in its plan. Core modules are always there.
   */
  modules: ModuleKey[];
  /** The signed-in person's role here, with what it allows. */
  role: {
    id: FacilityRole;
    /** true = can do everything (Facility Admin). */
    hasFullAccess: boolean;
    permissions: Permission[];
  };
}
