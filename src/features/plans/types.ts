import type { ModuleKey } from "@/features/modules";

/** The plans a facility can be on. */
export type PlanKey = "trial" | "basic" | "premium";

/** Where the facility's MediFlow runs: our cloud, or their own server. */
export type DeploymentKey = "cloud" | "self_hosted";

/** How MediFlow support helps a facility. */
export type SupportLevel = "email" | "priority";

/** A plan and what it includes. The super admin can edit it. */
export interface Plan {
  key: PlanKey;
  /** Price per facility per month, in PLATFORM_CURRENCY. 0 for the trial. */
  monthlyPrice: number;
  /** Most staff accounts a facility may have. `null` = no limit. */
  staffLimit: number | null;
  /** true = every module, including modules added to MediFlow later. */
  includesAllModules: boolean;
  /** The optional modules included (only used when includesAllModules is false). Core modules are always included. */
  modules: ModuleKey[];
  /** How long the trial lasts. Only used by the trial plan. */
  trialDays: number;
  support: SupportLevel;
  updatedAt: string;
}

/** What the super admin can change in a plan. */
export type PlanChanges = Omit<Plan, "key" | "updatedAt">;

/** A facility's plan and how far it has paid. */
export interface Subscription {
  plan: PlanKey;
  deployment: DeploymentKey;
  /** When the facility moved to this plan. */
  startedAt: string;
  /**
   * Trial: the day the trial ends.
   * Paid plans: the day the facility has paid up to ("paid until").
   */
  endsAt: string;
  /** The facility's own server address. Only for self-hosted facilities. */
  serverUrl: string;
}

/** A payment a facility made, recorded by the MediFlow team. */
export interface Payment {
  id: string;
  facilityId: string;
  plan: PlanKey;
  months: number;
  /** Total paid, in PLATFORM_CURRENCY. */
  amount: number;
  /** The new "paid until" date after this payment. */
  paidUntil: string;
  recordedBy: string;
  recordedAt: string;
}

/**
 * Where a facility is with paying, worked out from its subscription:
 *   trial        -> trying MediFlow, trial still running
 *   trial_ended  -> the trial is over and no plan was chosen
 *   paid         -> paid up
 *   due_soon     -> paid, but the next payment is due within 7 days
 *   overdue      -> the "paid until" date has passed
 */
export type BillingStatus =
  "trial" | "trial_ended" | "paid" | "due_soon" | "overdue";

/** The facility details the subscription screens and dialogs need. */
export interface SubscribedFacility {
  id: string;
  name: string;
  modules: ModuleKey[];
  staffCount: number;
  subscription: Subscription;
}

/** What the server returns after a plan change. */
export interface PlanChangeResult {
  subscription: Subscription;
  /** Modules the facility lost because the new plan doesn't include them. */
  removedModules: ModuleKey[];
}
