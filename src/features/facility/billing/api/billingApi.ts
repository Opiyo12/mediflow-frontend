import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type {
  BillingSettings,
  BillQueueItem,
  Charge,
  Payment,
  PaymentInput,
  PaymentMethod,
  PriceItem,
  Refund,
  ShiftSummary,
  VisitBill,
} from "../types";
import { billingMock } from "./billingMock";

/*
  Server calls for billing. The server knows the facility from the sign-in
  token and checks every rule itself (see ../billingRules.ts).
*/

export interface PriceListRow {
  code: string;
  kind: PriceItem["kind"];
  /** null = no price set yet. */
  price: number | null;
  updatedAt: string | null;
  updatedBy: string;
}

async function getQueue(): Promise<{
  due: BillQueueItem[];
  refunds: BillQueueItem[];
  receiptsToday: Payment[];
}> {
  if (USE_MOCK_API) return billingMock.getQueue();
  return apiRequest("/billing/queue");
}

async function getBill(visitId: string): Promise<VisitBill> {
  if (USE_MOCK_API) return billingMock.getBill(visitId);
  return apiRequest<VisitBill>(`/billing/visits/${visitId}`);
}

async function getPriceList(): Promise<PriceListRow[]> {
  if (USE_MOCK_API) return billingMock.getPriceList();
  return apiRequest<PriceListRow[]>("/billing/prices");
}

async function setPrice(code: string, price: number): Promise<void> {
  if (USE_MOCK_API) return billingMock.setPrice(code, price);
  await apiRequest(`/billing/prices/${code}`, {
    method: "PUT",
    body: { price },
  });
}

async function getMyShift(): Promise<ShiftSummary | null> {
  if (USE_MOCK_API) return billingMock.getMyShift();
  return apiRequest<ShiftSummary | null>("/billing/shifts/mine");
}

async function listShifts(): Promise<ShiftSummary[]> {
  if (USE_MOCK_API) return billingMock.listShifts();
  return apiRequest<ShiftSummary[]>("/billing/shifts");
}

async function openShift(openingFloat: number): Promise<ShiftSummary> {
  if (USE_MOCK_API) return billingMock.openShift(openingFloat);
  return apiRequest<ShiftSummary>("/billing/shifts", {
    method: "POST",
    body: { openingFloat },
  });
}

async function closeShift(
  shiftId: string,
  countedCash: number,
  note: string,
  expectedUpdatedAt: string,
): Promise<ShiftSummary> {
  if (USE_MOCK_API) {
    return billingMock.closeShift(
      shiftId,
      countedCash,
      note,
      expectedUpdatedAt,
    );
  }
  return apiRequest<ShiftSummary>(`/billing/shifts/${shiftId}/close`, {
    method: "POST",
    body: { countedCash, note, expectedUpdatedAt },
  });
}

async function takePayment(
  visitId: string,
  input: PaymentInput,
): Promise<Payment> {
  if (USE_MOCK_API) return billingMock.takePayment(visitId, input);
  return apiRequest<Payment>(`/billing/visits/${visitId}/payments`, {
    method: "POST",
    body: input,
  });
}

async function waiveCharge(
  chargeId: string,
  reason: string,
  expectedUpdatedAt: string,
): Promise<Charge> {
  if (USE_MOCK_API) {
    return billingMock.waiveCharge(chargeId, reason, expectedUpdatedAt);
  }
  return apiRequest<Charge>(`/billing/charges/${chargeId}/waive`, {
    method: "POST",
    body: { reason, expectedUpdatedAt },
  });
}

async function approveRefund(
  chargeId: string,
  reason: string,
  expectedUpdatedAt: string,
): Promise<Charge> {
  if (USE_MOCK_API) {
    return billingMock.approveRefund(chargeId, reason, expectedUpdatedAt);
  }
  return apiRequest<Charge>(`/billing/charges/${chargeId}/refund-approval`, {
    method: "POST",
    body: { reason, expectedUpdatedAt },
  });
}

async function payRefund(
  chargeId: string,
  method: PaymentMethod,
  reference: string,
  expectedUpdatedAt: string,
): Promise<Refund> {
  if (USE_MOCK_API) {
    return billingMock.payRefund(
      chargeId,
      method,
      reference,
      expectedUpdatedAt,
    );
  }
  return apiRequest<Refund>(`/billing/charges/${chargeId}/refund`, {
    method: "POST",
    body: { method, reference, expectedUpdatedAt },
  });
}

async function updateSettings(settings: BillingSettings): Promise<void> {
  if (USE_MOCK_API) return billingMock.updateSettings(settings);
  await apiRequest("/facility/billing-settings", {
    method: "PUT",
    body: settings,
  });
}

export const billingApi = {
  getQueue,
  getBill,
  getPriceList,
  setPrice,
  getMyShift,
  listShifts,
  openShift,
  closeShift,
  takePayment,
  waiveCharge,
  approveRefund,
  payRefund,
  updateSettings,
};
