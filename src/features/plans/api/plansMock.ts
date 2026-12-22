import {
  CORE_MODULE_KEYS,
  getEnglishModuleNames,
  withRequiredModules,
} from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import type { AuditSeverity } from "@/features/audit";
import { getCurrentUserName, recordEvent } from "@/mocks/auditLog";
import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
import {
  addDays,
  addMonths,
  getModulesOutsidePlan,
  getRenewalStart,
  PAID_PLAN_KEYS,
} from "../planRules";
import type {
  Payment,
  Plan,
  PlanChangeResult,
  PlanChanges,
  PlanKey,
  Subscription,
} from "../types";

/*
  FAKE version of the plans API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in plansApi.ts.
*/

/* ---------------- Helpers ---------------- */

const PLAN_NAMES: Record<PlanKey, string> = {
  trial: "Trial",
  basic: "Basic",
  premium: "Premium",
};

/** Writes a subscription change to the audit log. `facilityId` null = about a plan itself. */
function addSubscriptionEvent(
  database: MockDatabase,
  facilityId: string | null,
  action: string,
  message: string,
  severity: AuditSeverity = "info",
) {
  recordEvent(database, {
    category: "subscription",
    action: `subscription.${action}`,
    message,
    severity,
    facilityId,
  });
}

function findPlan(database: MockDatabase, key: PlanKey): Plan {
  const plan = database.plans.find((item) => item.key === key);
  if (!plan) {
    throw new Error("This plan could not be found.");
  }
  return plan;
}

/** Finds a facility that can still be billed (not archived). */
function findBillableFacility(database: MockDatabase, facilityId: string) {
  const facility = database.facilities.find((item) => item.id === facilityId);
  if (!facility) {
    throw new Error("This facility could not be found.");
  }
  if (facility.status === "closed") {
    throw new Error("Restore this facility before changing its subscription.");
  }
  return facility;
}

/** "Laboratory, Radiology" (English: the server writes the activity messages). */
function moduleNames(keys: ModuleKey[]): string {
  return getEnglishModuleNames(keys);
}

/** "17 Dec 2026", for activity messages. */
function shortDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Checks the plan form. Throws a friendly error if something is wrong. */
function checkPlanChanges(key: PlanKey, changes: PlanChanges) {
  const isWholeNumber = (value: number) => Number.isInteger(value);

  if (key === "trial" && changes.monthlyPrice !== 0) {
    throw new Error("The trial is always free.");
  }
  if (key !== "trial" && !(changes.monthlyPrice > 0)) {
    throw new Error("Enter a monthly price above zero.");
  }
  if (
    changes.staffLimit !== null &&
    (!isWholeNumber(changes.staffLimit) || changes.staffLimit < 1)
  ) {
    throw new Error("The staff limit must be a whole number from 1 up.");
  }
  if (
    key === "trial" &&
    (!isWholeNumber(changes.trialDays) ||
      changes.trialDays < 7 ||
      changes.trialDays > 90)
  ) {
    throw new Error("A trial lasts between 7 and 90 days.");
  }
}

/* ---------------- Plans ---------------- */

async function listPlans(): Promise<Plan[]> {
  await fakeNetworkDelay(400);
  return readMockDb().plans;
}

/**
 * Saves a plan. If the plan no longer includes some modules,
 * the facilities on it lose those modules (with a line in their history).
 */
async function updatePlan(key: PlanKey, changes: PlanChanges): Promise<Plan> {
  await fakeNetworkDelay();
  checkPlanChanges(key, changes);

  const database = readMockDb();
  const plan = findPlan(database, key);

  Object.assign(plan, {
    ...changes,
    // Store only optional modules, plus the modules they need.
    modules: changes.includesAllModules
      ? []
      : withRequiredModules(changes.modules).filter(
          (module) => !CORE_MODULE_KEYS.includes(module),
        ),
    trialDays: key === "trial" ? changes.trialDays : 0,
    updatedAt: new Date().toISOString(),
  });

  for (const facility of database.facilities) {
    if (facility.subscription.plan !== key) continue;
    const removed = getModulesOutsidePlan(facility.modules, plan);
    if (removed.length === 0) continue;

    facility.modules = facility.modules.filter(
      (module) => !removed.includes(module),
    );
    addSubscriptionEvent(
      database,
      facility.id,
      "modules_removed",
      `Modules removed because the ${PLAN_NAMES[key]} plan no longer includes them: ${moduleNames(removed)}`,
      "warning",
    );
  }

  addSubscriptionEvent(
    database,
    null,
    "plan_updated",
    `${PLAN_NAMES[key]} plan updated: $${plan.monthlyPrice}/month, ${plan.staffLimit ?? "unlimited"} staff, ${plan.includesAllModules ? "every module" : `core + ${plan.modules.length} modules`}`,
  );
  writeMockDb(database);
  return plan;
}

/* ---------------- One facility's subscription ---------------- */

/**
 * Moves a facility to another paid plan.
 * Modules the new plan doesn't include are switched off for the facility.
 */
async function changePlan(
  facilityId: string,
  newPlanKey: PlanKey,
): Promise<PlanChangeResult> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const facility = findBillableFacility(database, facilityId);
  const { subscription } = facility;

  if (!PAID_PLAN_KEYS.includes(newPlanKey)) {
    throw new Error("A facility can't go back to the trial.");
  }
  if (subscription.plan === newPlanKey) {
    throw new Error("The facility is already on this plan.");
  }

  const newPlan = findPlan(database, newPlanKey);
  const removedModules = getModulesOutsidePlan(facility.modules, newPlan);
  const now = new Date();

  facility.modules = facility.modules.filter(
    (module) => !removedModules.includes(module),
  );
  facility.subscription = {
    ...subscription,
    plan: newPlanKey,
    startedAt: now.toISOString(),
    // Leaving the trial: the first payment is due today.
    // Between paid plans: the "paid until" date stays the same.
    endsAt:
      subscription.plan === "trial" ? now.toISOString() : subscription.endsAt,
  };

  addSubscriptionEvent(
    database,
    facilityId,
    "plan_changed",
    `Plan changed from ${PLAN_NAMES[subscription.plan]} to ${PLAN_NAMES[newPlanKey]}`,
  );
  if (removedModules.length > 0) {
    addSubscriptionEvent(
      database,
      facilityId,
      "modules_removed",
      `Modules removed because the ${PLAN_NAMES[newPlanKey]} plan doesn't include them: ${moduleNames(removedModules)}`,
      "warning",
    );
  }

  writeMockDb(database);
  return { subscription: facility.subscription, removedModules };
}

/** Gives a facility more days to try MediFlow. */
async function extendTrial(
  facilityId: string,
  days: number,
): Promise<Subscription> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const facility = findBillableFacility(database, facilityId);

  if (facility.subscription.plan !== "trial") {
    throw new Error("Only a trial can be extended.");
  }

  const newEnd = addDays(getRenewalStart(facility.subscription), days);
  facility.subscription = {
    ...facility.subscription,
    endsAt: newEnd.toISOString(),
  };
  addSubscriptionEvent(
    database,
    facilityId,
    "trial_extended",
    `Trial extended by ${days} days (now ends ${shortDate(newEnd)})`,
  );

  writeMockDb(database);
  return facility.subscription;
}

/** Records money a facility paid, and moves its "paid until" date forward. */
async function recordPayment(
  facilityId: string,
  months: number,
): Promise<Subscription> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const facility = findBillableFacility(database, facilityId);
  const { subscription } = facility;

  if (subscription.plan === "trial") {
    throw new Error(
      "Move the facility to a paid plan before recording a payment.",
    );
  }
  if (!Number.isInteger(months) || months < 1) {
    throw new Error("Choose how many months were paid.");
  }

  const plan = findPlan(database, subscription.plan);
  const paidUntil = addMonths(getRenewalStart(subscription), months);
  const amount = plan.monthlyPrice * months;

  facility.subscription = { ...subscription, endsAt: paidUntil.toISOString() };
  database.payments.push({
    id: createId("pay"),
    facilityId,
    plan: subscription.plan,
    months,
    amount,
    paidUntil: paidUntil.toISOString(),
    recordedBy: getCurrentUserName(),
    recordedAt: new Date().toISOString(),
  });
  addSubscriptionEvent(
    database,
    facilityId,
    "payment_recorded",
    `Payment recorded: ${months} month${months === 1 ? "" : "s"} ($${amount}), paid until ${shortDate(paidUntil)}`,
  );

  writeMockDb(database);
  return facility.subscription;
}

/** A facility's payments, newest first. */
async function listPayments(facilityId: string): Promise<Payment[]> {
  await fakeNetworkDelay(400);
  return readMockDb()
    .payments.filter((payment) => payment.facilityId === facilityId)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
}

export const plansMock = {
  listPlans,
  updatePlan,
  changePlan,
  extendTrial,
  recordPayment,
  listPayments,
};
