/*
  The public "front door" of plans and subscriptions:
  the Trial / Basic / Premium plans, what each includes,
  and each facility's subscription (plan, payments, trial end).
  Used by the super admin (Subscriptions & Plans, facility pages) and,
  later, by the facility side (to know which modules and how many staff it may have).
*/
export { plansApi } from "./api/plansApi";
export {
  BillingDetail,
  BillingStatusBadge,
} from "./components/BillingStatusBadge";
export { PlanBadge } from "./components/PlanBadge";
export { PlanFeatures } from "./components/PlanDetails";
export { SubscriptionActions } from "./components/SubscriptionActions";
export { SubscriptionDialog } from "./components/SubscriptionDialog";
export type { SubscriptionAction } from "./components/SubscriptionDialog";
export {
  BILLING_STATUS_TONES,
  DEPLOYMENT_ICONS,
  DEPLOYMENT_KEYS,
  PLAN_TONES,
} from "./display";
export { usePlanPrice } from "./hooks/usePlanPrice";
export { usePlans } from "./hooks/usePlans";
export {
  addDays,
  addMonths,
  daysUntil,
  DUE_SOON_DAYS,
  formatPrice,
  getBillingStatus,
  getModulesOutsidePlan,
  getPlanModules,
  isModuleInPlan,
  isOverStaffLimit,
  needsAttention,
  PAID_PLAN_KEYS,
  PLAN_KEYS,
  PLATFORM_CURRENCY,
} from "./planRules";
export type {
  BillingStatus,
  DeploymentKey,
  Payment,
  Plan,
  PlanChangeResult,
  PlanChanges,
  PlanKey,
  SubscribedFacility,
  Subscription,
  SupportLevel,
} from "./types";
