import {
  daysUntil,
  DUE_SOON_DAYS,
  getBillingStatus,
  isOverStaffLimit,
  needsAttention,
  PAID_PLAN_KEYS,
} from "@/features/plans";
import type { Plan, PlanKey } from "@/features/plans";
import type { Facility } from "@/features/super-admin/facilities";
import type { Language, TranslationKey, TranslationValues } from "@/i18n";
import { formatDateIn, formatTimeAgo } from "@/lib/format";

/*
  The rules of the Subscriptions page that aren't UI:
  which facilities need attention, the filters and the headline numbers.
*/

/** One reason a subscription needs attention, ready to be translated. */
export interface AttentionReason {
  key: TranslationKey;
  values: TranslationValues;
  tone: "warning" | "danger";
}

/** Why this facility's subscription needs attention (empty = all good). */
export function getAttentionReasons(
  facility: Facility,
  plan: Plan | undefined,
  language: Language,
): AttentionReason[] {
  const { subscription } = facility;
  const when = formatTimeAgo(subscription.endsAt, language);
  const date = formatDateIn(subscription.endsAt, language);
  const reasons: AttentionReason[] = [];

  switch (getBillingStatus(subscription)) {
    case "trial":
      if (daysUntil(subscription.endsAt) <= DUE_SOON_DAYS) {
        reasons.push({
          key: "billing.trialEnds",
          values: { when },
          tone: "warning",
        });
      }
      break;
    case "trial_ended":
      reasons.push({
        key: "billing.trialEnded",
        values: { when },
        tone: "danger",
      });
      break;
    case "due_soon":
      reasons.push({ key: "billing.due", values: { when }, tone: "warning" });
      break;
    case "overdue":
      reasons.push({
        key: "billing.overdue",
        values: { date },
        tone: "danger",
      });
      break;
  }

  if (plan && isOverStaffLimit(facility.staffCount, plan)) {
    reasons.push({
      key: "billing.overStaff",
      values: { count: facility.staffCount, limit: plan.staffLimit ?? "" },
      tone: "warning",
    });
  }
  return reasons;
}

/** true when the facility has at least one reason to need attention. */
export function hasAttentionReasons(
  facility: Facility,
  plan: Plan | undefined,
): boolean {
  return (
    needsAttention(facility.subscription) ||
    (plan !== undefined && isOverStaffLimit(facility.staffCount, plan))
  );
}

/* ---------- Filters ---------- */

export type SubscriptionFilter = "all" | "trial" | "paid" | "attention";

export interface SubscriptionFilters {
  status: SubscriptionFilter;
  /** "" = any plan */
  plan: PlanKey | "";
  search: string;
}

/** Does the facility match the chosen tab, plan and search text? */
export function matchesFilters(
  facility: Facility,
  filters: SubscriptionFilters,
  getPlan: (key: PlanKey) => Plan | undefined,
): boolean {
  const { subscription } = facility;
  const matchesStatus = {
    all: true,
    trial: subscription.plan === "trial",
    paid: PAID_PLAN_KEYS.includes(subscription.plan),
    attention: hasAttentionReasons(facility, getPlan(subscription.plan)),
  }[filters.status];
  const matchesPlan = filters.plan === "" || subscription.plan === filters.plan;
  const matchesSearch = facility.name
    .toLowerCase()
    .includes(filters.search.trim().toLowerCase());
  return matchesStatus && matchesPlan && matchesSearch;
}

/* ---------- Headline numbers ---------- */

/** The numbers at the top of the page. Only billable (not archived) facilities count. */
export function getSubscriptionTotals(
  facilities: Facility[],
  getPlan: (key: PlanKey) => Plan | undefined,
) {
  // Monthly revenue: what ACTIVE facilities on paid plans pay each month.
  const paying = facilities.filter(
    (facility) =>
      facility.status === "active" &&
      PAID_PLAN_KEYS.includes(facility.subscription.plan),
  );
  const monthlyRevenue = paying.reduce(
    (total, facility) =>
      total + (getPlan(facility.subscription.plan)?.monthlyPrice ?? 0),
    0,
  );

  const statuses = facilities.map((facility) =>
    getBillingStatus(facility.subscription),
  );
  const onTrial = facilities.filter(
    (facility) => getBillingStatus(facility.subscription) === "trial",
  );

  return {
    monthlyRevenue,
    payingCount: paying.length,
    trialCount: onTrial.length,
    trialsEndingSoon: onTrial.filter(
      (facility) => daysUntil(facility.subscription.endsAt) <= DUE_SOON_DAYS,
    ).length,
    overdueCount: statuses.filter(
      (status) => status === "overdue" || status === "trial_ended",
    ).length,
  };
}
