import { CORE_MODULE_KEYS, MODULE_CATALOG } from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import type { Language } from "@/i18n";
import type { BillingStatus, Plan, PlanKey, Subscription } from "./types";

/*
  The rules of plans and subscriptions, in one place.
  Used by the screens AND by the mock API, so both always agree.
*/

/** Every price is in this currency. */
export const PLATFORM_CURRENCY = "USD";

/** The plans, in display order. */
export const PLAN_KEYS: PlanKey[] = ["trial", "basic", "premium"];

/** The plans a facility pays for (a facility can't move back to the trial). */
export const PAID_PLAN_KEYS: PlanKey[] = ["basic", "premium"];

/** A payment due within this many days is "due soon". */
export const DUE_SOON_DAYS = 7;

/** The choices in "Extend trial" and "Record payment". */
export const TRIAL_EXTENSION_DAYS = [7, 14, 30];
export const PAYMENT_MONTHS = [1, 3, 6, 12];

/* ---------- Plans and modules ---------- */

/** Every module a plan includes, core modules too. */
export function getPlanModules(plan: Plan): ModuleKey[] {
  if (plan.includesAllModules) {
    return MODULE_CATALOG.map((module) => module.key);
  }
  return [...new Set([...CORE_MODULE_KEYS, ...plan.modules])];
}

export function isModuleInPlan(plan: Plan, key: ModuleKey): boolean {
  return getPlanModules(plan).includes(key);
}

/** The modules in the list that the plan does NOT include. */
export function getModulesOutsidePlan(
  modules: ModuleKey[],
  plan: Plan,
): ModuleKey[] {
  const included = getPlanModules(plan);
  return modules.filter((key) => !included.includes(key));
}

/** true when the facility has more staff than its plan allows. */
export function isOverStaffLimit(staffCount: number, plan: Plan): boolean {
  return plan.staffLimit !== null && staffCount > plan.staffLimit;
}

/* ---------- Dates ---------- */

const DAY = 24 * 60 * 60 * 1000;

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY);
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/** Whole days from today to the date: 3 = in 3 days, 0 = today, -2 = 2 days ago. */
export function daysUntil(isoDate: string, now = new Date()): number {
  return Math.ceil((new Date(isoDate).getTime() - now.getTime()) / DAY);
}

/**
 * The date a new payment or trial extension counts from:
 * the current end date, or today if that date has already passed.
 */
export function getRenewalStart(subscription: Subscription, now = new Date()) {
  const endsAt = new Date(subscription.endsAt);
  return endsAt > now ? endsAt : now;
}

/* ---------- Billing status ---------- */

/** Where the facility is with paying (see BillingStatus). */
export function getBillingStatus(
  subscription: Subscription,
  now = new Date(),
): BillingStatus {
  const daysLeft = daysUntil(subscription.endsAt, now);
  if (subscription.plan === "trial") {
    return daysLeft > 0 ? "trial" : "trial_ended";
  }
  if (daysLeft < 0) return "overdue";
  if (daysLeft <= DUE_SOON_DAYS) return "due_soon";
  return "paid";
}

/** true for subscriptions the MediFlow team should look at soon. */
export function needsAttention(subscription: Subscription, now = new Date()) {
  const status = getBillingStatus(subscription, now);
  const trialEndsSoon =
    status === "trial" && daysUntil(subscription.endsAt, now) <= DUE_SOON_DAYS;
  return status !== "paid" && (status !== "trial" || trialEndsSoon);
}

/* ---------- Money ---------- */

const LOCALES: Record<Language, string> = { en: "en-US", fr: "fr-FR" };

/** 149 -> "$149" (English) or "149 $US" (French). */
export function formatPrice(amount: number, language: Language): string {
  return new Intl.NumberFormat(LOCALES[language], {
    style: "currency",
    currency: PLATFORM_CURRENCY,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}
