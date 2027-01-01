import {
  assertPaidIfRequired,
  cancelChargesFor,
  createCharge,
  isPaymentHeld,
} from "@/features/facility/billing/api/billingMock";
import { labItemCode } from "@/features/facility/billing/billingRules";
import { getMrnPrefix } from "@/features/facility/patients/api/patientsMock";
import type { Patient } from "@/features/facility/patients/types";
import { isOpen } from "@/features/facility/visits/triageRules";
import type { Visit } from "@/features/facility/visits/types";
import { ApiError } from "@/lib/errors";
import { recordEvent } from "@/mocks/auditLog";
import { requireModulePermission, roleCan } from "@/mocks/callerWorkplace";
import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
import { englishText } from "@/mocks/serverText";
import { findLabTest } from "../labCatalog";
import {
  CANCEL_REASON_MIN_LENGTH,
  canOrderFor,
  checkCriticalCall,
  checkResults,
  CLINICAL_NOTE_MAX_LENGTH,
  compareLabOrders,
  CORRECTION_REASON_MIN_LENGTH,
  hasCriticalResult,
  isPending,
  LAB_PRIORITIES,
  REJECTION_REASONS,
} from "../labRules";
import type {
  CriticalCall,
  CriticalCallInput,
  LabOrder,
  LabOrderInput,
  LabOrderSummary,
  RejectionReason,
  ResultInput,
} from "../types";

/*
  FAKE version of the laboratory API, used while VITE_USE_MOCK_API=true.
  Like the real server must, it checks every rule again (BR-LAB-15, see
  ../labRules.ts): the caller's facility only, the Laboratory module on, and
  the right permission:
    laboratory.view     see orders; released results only (BR-LAB-09)
    laboratory.create   order tests and acknowledge results (clinicians)
    laboratory.edit     collect, reject, enter results (laboratory staff)
    laboratory.approve  verify, release and correct results
  The audit log records accession / visit numbers and test codes only.
*/

/* ---------------- Helpers ---------------- */

function requireLab(
  database: MockDatabase,
  action: "view" | "create" | "edit" | "approve",
) {
  return requireModulePermission(
    database,
    "laboratory",
    `laboratory.${action}`,
  );
}

function findOwnOrder(
  database: MockDatabase,
  facilityId: string,
  orderId: string,
): LabOrder {
  const order = database.labOrders.find(
    (item) => item.id === orderId && item.facilityId === facilityId,
  );
  if (!order) throw new Error(englishText("lab.error.notFound"));
  return order;
}

function patientOf(database: MockDatabase, order: LabOrder): Patient {
  return database.patients.find((item) => item.id === order.patientId)!;
}

function assertSameVersion(order: LabOrder, expectedUpdatedAt: string) {
  if (order.updatedAt !== expectedUpdatedAt) {
    throw new ApiError(englishText("lab.error.changedMeanwhile"), 409);
  }
}

function assertStatus(order: LabOrder, ...allowed: LabOrder["status"][]) {
  if (!allowed.includes(order.status)) {
    throw new Error(
      englishText("lab.error.wrongStatus", { status: order.status }),
    );
  }
}

/**
 * The order as the caller may see it: someone who doesn't work in the
 * laboratory never sees results before they are verified (BR-LAB-09).
 */
function present(
  database: MockDatabase,
  order: LabOrder,
  canSeeUnreleased: boolean,
): LabOrderSummary {
  const hideResults = order.status === "resulted" && !canSeeUnreleased;
  const visit = database.visits.find((item) => item.id === order.visitId);
  return {
    ...order,
    results: hideResults ? [] : order.results,
    patient: patientOf(database, order),
    // BR-BIL-03: the specimen waits for payment at the cashier.
    isPaymentHeld:
      order.status === "ordered" &&
      !!visit &&
      isPaymentHeld(database, visit, { kind: "lab_order", id: order.id }),
  };
}

/** "RGH-L-2026-00001": the facility's next accession number, never reused (BR-LAB-04). */
function getNextAccession(
  database: MockDatabase,
  facilityId: string,
  facilityName: string,
): string {
  const start = `${getMrnPrefix(facilityName)}-L-${new Date().getFullYear()}-`;
  const used = database.labOrders
    .filter((order) => order.facilityId === facilityId)
    .flatMap((order) => [
      order.specimen?.accessionNumber ?? "",
      ...order.rejections.map((item) => item.accessionNumber),
    ])
    .filter((number) => number.startsWith(start))
    .map((number) => Number(number.slice(start.length)));
  const highest = used.reduce((max, value) => Math.max(max, value), 0);
  return `${start}${String(highest + 1).padStart(5, "0")}`;
}

/** BR-LAB-08: refuses a missing or incomplete call; returns it when fine. */
function assertCall(
  call: CriticalCallInput | null,
  resultedAt: string,
): CriticalCallInput {
  const issue = checkCriticalCall(call, resultedAt)[0];
  if (issue || !call) {
    throw new Error(englishText(issue?.message ?? "lab.rule.callRequired"));
  }
  return call;
}

function toCall(call: CriticalCallInput, recordedBy: string): CriticalCall {
  return {
    notifiedName: call.notifiedName.trim(),
    method: call.method,
    notifiedAt: new Date(call.notifiedAt).toISOString(),
    isReadBack: true,
    recordedBy,
  };
}

/* ---------------- Reading ---------------- */

/** The laboratory's work: pending orders in priority order, and today's released ones. */
async function getWorklist(): Promise<{
  pending: LabOrderSummary[];
  releasedToday: LabOrderSummary[];
}> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, role } = requireLab(database, "view");
  const canSee = roleCan(role, "laboratory.edit");
  const own = database.labOrders.filter(
    (order) => order.facilityId === facility.id,
  );
  const today = new Date().toDateString();
  return {
    pending: own
      .filter(isPending)
      .sort(compareLabOrders)
      .map((order) => present(database, order, canSee)),
    releasedToday: own
      .filter(
        (order) =>
          order.status === "released" &&
          new Date(order.verifiedAt!).toDateString() === today,
      )
      .sort((a, b) => b.verifiedAt!.localeCompare(a.verifiedAt!))
      .map((order) => present(database, order, canSee)),
  };
}

async function getOrder(orderId: string): Promise<LabOrderSummary> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility, role } = requireLab(database, "view");
  const order = findOwnOrder(database, facility.id, orderId);
  return present(database, order, roleCan(role, "laboratory.edit"));
}

/** A visit's orders, newest first (for the consultation). */
async function listVisitOrders(visitId: string): Promise<LabOrderSummary[]> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility, role } = requireLab(database, "view");
  return database.labOrders
    .filter(
      (order) => order.facilityId === facility.id && order.visitId === visitId,
    )
    .sort((a, b) => b.orderedAt.localeCompare(a.orderedAt))
    .map((order) => present(database, order, roleCan(role, "laboratory.edit")));
}

/** A patient's released results, newest first (for the patient record). */
async function listPatientResults(
  patientId: string,
): Promise<LabOrderSummary[]> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility } = requireLab(database, "view");
  return database.labOrders
    .filter(
      (order) =>
        order.facilityId === facility.id &&
        order.patientId === patientId &&
        order.status === "released",
    )
    .sort((a, b) => b.verifiedAt!.localeCompare(a.verifiedAt!))
    .map((order) => present(database, order, false));
}

/* ---------------- Clinician ---------------- */

/** BR-LAB-01, 02: one order per test, for an open visit. */
async function orderTests(
  visitId: string,
  input: LabOrderInput,
): Promise<LabOrder[]> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account, role } = requireLab(database, "create");
  const visit: Visit | undefined = database.visits.find(
    (item) => item.id === visitId && item.facilityId === facility.id,
  );
  if (!visit) throw new Error(englishText("emergency.error.visitNotFound"));
  // The clinician of this kind of visit (BR-LAB-01).
  const clinician =
    visit.type === "outpatient" ? "opd.approve" : "emergency.edit";
  if (!roleCan(role, clinician)) {
    throw new Error("Your role doesn't allow this.");
  }
  if (!isOpen(visit)) throw new Error(englishText("emergency.error.closed"));

  const codes = [...new Set(input.testCodes)];
  if (codes.length === 0) throw new Error(englishText("lab.error.noTests"));
  if (!LAB_PRIORITIES.includes(input.priority)) {
    throw new Error(englishText("lab.error.priority"));
  }
  if (input.clinicalNote.trim().length > CLINICAL_NOTE_MAX_LENGTH) {
    throw new Error(
      englishText("lab.rule.tooLong", { max: CLINICAL_NOTE_MAX_LENGTH }),
    );
  }
  const patient = database.patients.find(
    (item) => item.id === visit.patientId,
  )!;
  for (const code of codes) {
    const test = findLabTest(code);
    if (!test) throw new Error(englishText("lab.error.unknownTest"));
    if (!canOrderFor(test, patient)) {
      throw new Error(englishText("lab.error.wrongSex", { test: code }));
    }
    const pending = database.labOrders.some(
      (order) =>
        order.visitId === visit.id &&
        order.testCode === code &&
        isPending(order),
    );
    if (pending) {
      throw new Error(englishText("lab.error.alreadyOrdered", { test: code }));
    }
  }

  const now = new Date().toISOString();
  const orders = codes.map((code): LabOrder => ({
    id: createId("lab"),
    facilityId: facility.id,
    patientId: patient.id,
    visitId: visit.id,
    visitNumber: visit.visitNumber,
    testCode: code,
    priority: input.priority,
    clinicalNote: input.clinicalNote.trim(),
    status: "ordered",
    orderedAt: now,
    orderedBy: account.fullName,
    specimen: null,
    rejections: [],
    results: [],
    resultedAt: null,
    resultedBy: "",
    resultedById: "",
    verifiedAt: null,
    verifiedBy: "",
    isSelfVerified: false,
    criticalCall: null,
    corrections: [],
    acknowledgedAt: null,
    acknowledgedBy: "",
    cancelledAt: null,
    cancelledBy: "",
    cancelReason: "",
    updatedAt: now,
  }));
  database.labOrders.push(...orders);
  // BR-BIL-01: each test is charged when it is ordered.
  for (const order of orders) {
    createCharge(database, {
      visit,
      patient,
      itemCode: labItemCode(order.testCode),
      source: { kind: "lab_order", id: order.id },
    });
  }
  recordEvent(database, {
    category: "laboratory",
    action: "lab.order",
    message: `${input.priority.toUpperCase()} tests ordered for ${visit.visitNumber}: ${codes.join(", ")}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return orders;
}

/** BR-LAB-11: before results are entered, by the clinician or the laboratory. */
async function cancelOrder(
  orderId: string,
  reason: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, account, role } = requireLab(database, "view");
  if (
    !roleCan(role, "laboratory.create") &&
    !roleCan(role, "laboratory.edit")
  ) {
    throw new Error("Your role doesn't allow this.");
  }
  const order = findOwnOrder(database, facility.id, orderId);
  assertStatus(order, "ordered", "collected");
  assertSameVersion(order, expectedUpdatedAt);
  if (reason.trim().length < CANCEL_REASON_MIN_LENGTH) {
    throw new Error(
      englishText("lab.rule.reason", { min: CANCEL_REASON_MIN_LENGTH }),
    );
  }
  const now = new Date().toISOString();
  Object.assign(order, {
    status: "cancelled",
    cancelledAt: now,
    cancelledBy: account.fullName,
    cancelReason: reason.trim(),
    updatedAt: now,
  });
  // BR-BIL-05: unpaid -> void; already paid -> refund due.
  cancelChargesFor(
    database,
    { kind: "lab_order", id: order.id },
    reason.trim(),
    account.fullName,
  );
  recordEvent(database, {
    category: "laboratory",
    action: "lab.cancel",
    message: `${order.testCode} for ${order.visitNumber} cancelled`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return order;
}

/** BR-LAB-09: the clinician has seen the released (or corrected) result. */
async function acknowledgeResults(
  orderId: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility, account } = requireLab(database, "create");
  const order = findOwnOrder(database, facility.id, orderId);
  assertStatus(order, "released");
  assertSameVersion(order, expectedUpdatedAt);
  const now = new Date().toISOString();
  Object.assign(order, {
    acknowledgedAt: now,
    acknowledgedBy: account.fullName,
    updatedAt: now,
  });
  writeMockDb(database);
  return order;
}

/* ---------------- Laboratory ---------------- */

/** BR-LAB-04: the specimen is taken; it gets a new accession number. */
async function collectSpecimen(
  orderId: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, account } = requireLab(database, "edit");
  const order = findOwnOrder(database, facility.id, orderId);
  assertStatus(order, "ordered");
  assertSameVersion(order, expectedUpdatedAt);
  // BR-BIL-03: when the facility asks for payment first.
  const visit = database.visits.find((item) => item.id === order.visitId)!;
  assertPaidIfRequired(database, visit, { kind: "lab_order", id: order.id });
  const now = new Date().toISOString();
  Object.assign(order, {
    status: "collected",
    specimen: {
      accessionNumber: getNextAccession(database, facility.id, facility.name),
      collectedAt: now,
      collectedBy: account.fullName,
    },
    updatedAt: now,
  });
  recordEvent(database, {
    category: "laboratory",
    action: "lab.collect",
    message: `Specimen ${order.specimen!.accessionNumber} collected: ${order.testCode} for ${order.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return order;
}

/** BR-LAB-05: the specimen can't be used; the order waits for a new one. */
async function rejectSpecimen(
  orderId: string,
  reason: RejectionReason,
  note: string,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, account } = requireLab(database, "edit");
  const order = findOwnOrder(database, facility.id, orderId);
  assertStatus(order, "collected");
  assertSameVersion(order, expectedUpdatedAt);
  if (!REJECTION_REASONS.includes(reason)) {
    throw new Error(englishText("lab.error.rejectionReason"));
  }
  const now = new Date().toISOString();
  const accessionNumber = order.specimen!.accessionNumber;
  order.rejections.push({
    accessionNumber,
    reason,
    note: note.trim(),
    rejectedAt: now,
    rejectedBy: account.fullName,
  });
  Object.assign(order, {
    status: "ordered",
    specimen: null,
    results: [],
    resultedAt: null,
    resultedBy: "",
    resultedById: "",
    updatedAt: now,
  });
  recordEvent(database, {
    category: "laboratory",
    action: "lab.reject",
    severity: "warning",
    message: `Specimen ${accessionNumber} rejected (${reason}): a new specimen is needed for ${order.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return order;
}

/** BR-LAB-06: results entered (or entered again) before verification. */
async function enterResults(
  orderId: string,
  input: ResultInput,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireLab(database, "edit");
  const order = findOwnOrder(database, facility.id, orderId);
  assertStatus(order, "collected", "resulted");
  assertSameVersion(order, expectedUpdatedAt);
  const test = findLabTest(order.testCode)!;
  // Never trust flags sent by the browser: work them out again.
  const { issues, results } = checkResults(
    test,
    input,
    patientOf(database, order),
  );
  if (issues.length > 0) {
    throw new Error(englishText(issues[0].message, issues[0].values));
  }
  const now = new Date().toISOString();
  Object.assign(order, {
    status: "resulted",
    results,
    resultedAt: now,
    resultedBy: account.fullName,
    resultedById: account.id,
    updatedAt: now,
  });
  recordEvent(database, {
    category: "laboratory",
    action: "lab.result",
    message: `Results entered for ${order.specimen!.accessionNumber} (${order.testCode}), waiting for verification`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return order;
}

/** BR-LAB-07, 08: verified results are released to the clinician. */
async function verifyResults(
  orderId: string,
  call: CriticalCallInput | null,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireLab(database, "approve");
  const order = findOwnOrder(database, facility.id, orderId);
  assertStatus(order, "resulted");
  assertSameVersion(order, expectedUpdatedAt);

  const isSelf = order.resultedById === account.id;
  const record = database.facilities.find((item) => item.id === facility.id)!;
  if (isSelf && !record.labAllowsSelfVerification) {
    throw new Error(englishText("lab.error.selfVerification"));
  }
  const isCriticalResult = hasCriticalResult(order.results);
  const checkedCall = isCriticalResult
    ? assertCall(call, order.resultedAt!)
    : null;

  const now = new Date().toISOString();
  Object.assign(order, {
    status: "released",
    verifiedAt: now,
    verifiedBy: account.fullName,
    isSelfVerified: isSelf,
    criticalCall: checkedCall ? toCall(checkedCall, account.fullName) : null,
    updatedAt: now,
  });
  const accession = order.specimen!.accessionNumber;
  recordEvent(database, {
    category: "laboratory",
    action: isSelf ? "lab.verify_self" : "lab.verify",
    severity: isSelf || isCriticalResult ? "warning" : "info",
    message: isSelf
      ? `Results ${accession} (${order.testCode}) verified and released by the person who entered them`
      : `Results ${accession} (${order.testCode}) verified and released`,
    facilityId: facility.id,
  });
  if (checkedCall) {
    recordEvent(database, {
      category: "laboratory",
      action: "lab.critical_call",
      severity: "warning",
      message: `Critical result ${accession}: ${checkedCall.notifiedName.trim()} told by ${checkedCall.method === "phone" ? "phone" : "in person"}, read back`,
      facilityId: facility.id,
    });
  }
  writeMockDb(database);
  return order;
}

/** BR-LAB-10: a released result is corrected, never overwritten. */
async function correctResults(
  orderId: string,
  input: ResultInput,
  reason: string,
  call: CriticalCallInput | null,
  expectedUpdatedAt: string,
): Promise<LabOrder> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireLab(database, "approve");
  const order = findOwnOrder(database, facility.id, orderId);
  assertStatus(order, "released");
  assertSameVersion(order, expectedUpdatedAt);
  if (reason.trim().length < CORRECTION_REASON_MIN_LENGTH) {
    throw new Error(
      englishText("lab.rule.reason", { min: CORRECTION_REASON_MIN_LENGTH }),
    );
  }
  const test = findLabTest(order.testCode)!;
  const { issues, results } = checkResults(
    test,
    input,
    patientOf(database, order),
  );
  if (issues.length > 0) {
    throw new Error(englishText(issues[0].message, issues[0].values));
  }
  if (JSON.stringify(results) === JSON.stringify(order.results)) {
    throw new Error(englishText("lab.error.noChange"));
  }
  const now = new Date().toISOString();
  const checkedCall = hasCriticalResult(results)
    ? assertCall(call, order.resultedAt!)
    : null;

  order.corrections.push({
    previousResults: order.results,
    reason: reason.trim(),
    correctedAt: now,
    correctedBy: account.fullName,
  });
  Object.assign(order, {
    results,
    criticalCall: checkedCall
      ? toCall(checkedCall, account.fullName)
      : order.criticalCall,
    // The clinician must see the corrected result again.
    acknowledgedAt: null,
    acknowledgedBy: "",
    updatedAt: now,
  });
  recordEvent(database, {
    category: "laboratory",
    action: "lab.correct",
    severity: "warning",
    message: `Released results ${order.specimen!.accessionNumber} (${order.testCode}) corrected; the original is kept`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return order;
}

/* ---------------- Used by other features' servers ---------------- */

/**
 * BR-LAB-12: a visit closed without a signed consultation cancels the orders
 * still waiting for a specimen. Called by the visits server; no permission
 * check of its own (the visit close already did it).
 */
export function cancelUncollectedOrders(
  database: MockDatabase,
  visit: Visit,
  by: string,
) {
  const now = new Date().toISOString();
  const waiting = database.labOrders.filter(
    (order) => order.visitId === visit.id && order.status === "ordered",
  );
  for (const order of waiting) {
    Object.assign(order, {
      status: "cancelled",
      cancelledAt: now,
      cancelledBy: by,
      cancelReason: "Visit closed before the specimen was taken",
      updatedAt: now,
    });
    cancelChargesFor(
      database,
      { kind: "lab_order", id: order.id },
      "Visit closed before the specimen was taken",
      by,
    );
  }
  if (waiting.length > 0) {
    recordEvent(database, {
      category: "laboratory",
      action: "lab.cancel_visit_closed",
      message: `${waiting.length} test(s) for ${visit.visitNumber} cancelled: visit closed before the specimen was taken`,
      facilityId: visit.facilityId,
    });
  }
}

/** BR-LAB-13: how many of a visit's tests are not released yet. */
export function countPendingOrders(
  database: MockDatabase,
  visitId: string,
): number {
  return database.labOrders.filter(
    (order) => order.visitId === visitId && isPending(order),
  ).length;
}

export const laboratoryMock = {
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
