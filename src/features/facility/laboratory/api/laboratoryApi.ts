import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type {
  CriticalCallInput,
  LabOrder,
  LabOrderInput,
  LabOrderSummary,
  RejectionReason,
  ResultInput,
} from "../types";
import { laboratoryMock } from "./laboratoryMock";

/*
  Server calls for the laboratory. The server knows the facility from the
  sign-in token and checks every rule itself (see ../labRules.ts). Changes
  send `expectedUpdatedAt`, the version the person opened (409 if stale).
*/

async function getWorklist(): Promise<{
  pending: LabOrderSummary[];
  releasedToday: LabOrderSummary[];
}> {
  if (USE_MOCK_API) return laboratoryMock.getWorklist();
  return apiRequest("/laboratory/worklist");
}

async function getOrder(orderId: string): Promise<LabOrderSummary> {
  if (USE_MOCK_API) return laboratoryMock.getOrder(orderId);
  return apiRequest<LabOrderSummary>(`/laboratory/orders/${orderId}`);
}

/** A visit's orders, newest first. Unverified results are hidden from clinicians. */
async function listVisitOrders(visitId: string): Promise<LabOrderSummary[]> {
  if (USE_MOCK_API) return laboratoryMock.listVisitOrders(visitId);
  return apiRequest<LabOrderSummary[]>(`/visits/${visitId}/lab-orders`);
}

/** A patient's released results, newest first. */
async function listPatientResults(
  patientId: string,
): Promise<LabOrderSummary[]> {
  if (USE_MOCK_API) return laboratoryMock.listPatientResults(patientId);
  return apiRequest<LabOrderSummary[]>(`/patients/${patientId}/lab-results`);
}

async function orderTests(
  visitId: string,
  input: LabOrderInput,
): Promise<LabOrder[]> {
  if (USE_MOCK_API) return laboratoryMock.orderTests(visitId, input);
  return apiRequest<LabOrder[]>(`/visits/${visitId}/lab-orders`, {
    method: "POST",
    body: input,
  });
}

async function cancelOrder(
  orderId: string,
  reason: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  if (USE_MOCK_API) {
    return laboratoryMock.cancelOrder(orderId, reason, expectedUpdatedAt);
  }
  return apiRequest<LabOrder>(`/laboratory/orders/${orderId}/cancel`, {
    method: "POST",
    body: { reason, expectedUpdatedAt },
  });
}

async function acknowledgeResults(
  orderId: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  if (USE_MOCK_API) {
    return laboratoryMock.acknowledgeResults(orderId, expectedUpdatedAt);
  }
  return apiRequest<LabOrder>(`/laboratory/orders/${orderId}/acknowledge`, {
    method: "POST",
    body: { expectedUpdatedAt },
  });
}

async function collectSpecimen(
  orderId: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  if (USE_MOCK_API) {
    return laboratoryMock.collectSpecimen(orderId, expectedUpdatedAt);
  }
  return apiRequest<LabOrder>(`/laboratory/orders/${orderId}/specimen`, {
    method: "POST",
    body: { expectedUpdatedAt },
  });
}

async function rejectSpecimen(
  orderId: string,
  reason: RejectionReason,
  note: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  if (USE_MOCK_API) {
    return laboratoryMock.rejectSpecimen(
      orderId,
      reason,
      note,
      expectedUpdatedAt,
    );
  }
  return apiRequest<LabOrder>(`/laboratory/orders/${orderId}/specimen/reject`, {
    method: "POST",
    body: { reason, note, expectedUpdatedAt },
  });
}

async function enterResults(
  orderId: string,
  input: ResultInput,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  if (USE_MOCK_API) {
    return laboratoryMock.enterResults(orderId, input, expectedUpdatedAt);
  }
  return apiRequest<LabOrder>(`/laboratory/orders/${orderId}/results`, {
    method: "PUT",
    body: { values: input, expectedUpdatedAt },
  });
}

async function verifyResults(
  orderId: string,
  call: CriticalCallInput | null,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  if (USE_MOCK_API) {
    return laboratoryMock.verifyResults(orderId, call, expectedUpdatedAt);
  }
  return apiRequest<LabOrder>(`/laboratory/orders/${orderId}/verify`, {
    method: "POST",
    body: { criticalCall: call, expectedUpdatedAt },
  });
}

async function correctResults(
  orderId: string,
  input: ResultInput,
  reason: string,
  call: CriticalCallInput | null,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  if (USE_MOCK_API) {
    return laboratoryMock.correctResults(
      orderId,
      input,
      reason,
      call,
      expectedUpdatedAt,
    );
  }
  return apiRequest<LabOrder>(`/laboratory/orders/${orderId}/corrections`, {
    method: "POST",
    body: { values: input, reason, criticalCall: call, expectedUpdatedAt },
  });
}

export const laboratoryApi = {
  getWorklist,
  getOrder,
  listVisitOrders,
  listPatientResults,
  orderTests,
  cancelOrder,
  acknowledgeResults,
  collectSpecimen,
  rejectSpecimen,
  enterResults,
  verifyResults,
  correctResults,
};
