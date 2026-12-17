import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type {
  Payment,
  Plan,
  PlanChangeResult,
  PlanChanges,
  PlanKey,
  Subscription,
} from "../types";
import { plansMock } from "./plansMock";

/*
  Server calls for plans and facility subscriptions.
  Uses the fake data (plansMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/** The Trial, Basic and Premium plans. */
async function listPlans(): Promise<Plan[]> {
  if (USE_MOCK_API) {
    return plansMock.listPlans();
  }
  return apiRequest<Plan[]>("/plans");
}

/** Saves a plan's price, limits and modules. */
async function updatePlan(key: PlanKey, changes: PlanChanges): Promise<Plan> {
  if (USE_MOCK_API) {
    return plansMock.updatePlan(key, changes);
  }
  return apiRequest<Plan>(`/plans/${key}`, { method: "PATCH", body: changes });
}

/** Moves a facility to another paid plan. */
async function changePlan(
  facilityId: string,
  plan: PlanKey,
): Promise<PlanChangeResult> {
  if (USE_MOCK_API) {
    return plansMock.changePlan(facilityId, plan);
  }
  return apiRequest<PlanChangeResult>(
    `/facilities/${facilityId}/subscription/plan`,
    { method: "PUT", body: { plan } },
  );
}

/** Adds days to a facility's trial. */
async function extendTrial(
  facilityId: string,
  days: number,
): Promise<Subscription> {
  if (USE_MOCK_API) {
    return plansMock.extendTrial(facilityId, days);
  }
  return apiRequest<Subscription>(
    `/facilities/${facilityId}/subscription/extend-trial`,
    { method: "POST", body: { days } },
  );
}

/** Records a payment for a number of months. */
async function recordPayment(
  facilityId: string,
  months: number,
): Promise<Subscription> {
  if (USE_MOCK_API) {
    return plansMock.recordPayment(facilityId, months);
  }
  return apiRequest<Subscription>(`/facilities/${facilityId}/payments`, {
    method: "POST",
    body: { months },
  });
}

/** A facility's payment history, newest first. */
async function listPayments(facilityId: string): Promise<Payment[]> {
  if (USE_MOCK_API) {
    return plansMock.listPayments(facilityId);
  }
  return apiRequest<Payment[]>(`/facilities/${facilityId}/payments`);
}

export const plansApi = {
  listPlans,
  updatePlan,
  changePlan,
  extendTrial,
  recordPayment,
  listPayments,
};
