import { getMrnPrefix } from "@/features/facility/patients/api/patientsMock";
import type { Patient } from "@/features/facility/patients/types";
import type { Visit } from "@/features/facility/visits/types";
import { ApiError } from "@/lib/errors";
import { recordEvent } from "@/mocks/auditLog";
import { requireModulePermission } from "@/mocks/callerWorkplace";
import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
import { englishText } from "@/mocks/serverText";
import {
  checkAmount,
  checkPayment,
  checkPrice,
  checkReason,
  CURRENCIES,
  decidePayer,
  DEFAULT_BILLING_SETTINGS,
  isActiveCharge,
  isKnownItem,
  listPriceItems,
  needsPaymentFirst,
  PAYMENT_METHODS,
  PAYMENT_RULES,
  REFERENCE_PATTERN,
} from "../billingRules";
import type {
  BillingSettings,
  BillQueueItem,
  CashShift,
  Charge,
  ChargeSource,
  Payment,
  PaymentInput,
  PaymentMethod,
  PriceItem,
  Refund,
  ShiftSummary,
  VisitBill,
} from "../types";

/*
  FAKE version of the billing API, used while VITE_USE_MOCK_API=true.
  It checks every rule again (BR-BIL-12, see ../billingRules.ts), for the
  caller's facility only:
    billing.view     see bills, receipts and the price list
    billing.create   open / close own shift, take payments, pay out refunds
    billing.edit     change prices
    billing.approve  waive charges, approve refunds, see every shift
  The audit log carries receipt / visit / refund numbers and amounts only.
*/

/* ---------------- Shared with other features' servers ---------------- */

export function getBillingSettings(
  database: MockDatabase,
  facilityId: string,
): BillingSettings {
  const facility = database.facilities.find((item) => item.id === facilityId);
  return facility?.billing ?? DEFAULT_BILLING_SETTINGS;
}

/** The charge a service created (the latest one still counting). */
export function chargeFor(
  database: MockDatabase,
  source: ChargeSource,
): Charge | undefined {
  return database.charges
    .filter(
      (charge) =>
        charge.source.kind === source.kind && charge.source.id === source.id,
    )
    .filter(isActiveCharge)
    .at(-1);
}

/**
 * BR-BIL-01, 02: charges a service, priced from the price list now.
 * Called by the visits and laboratory servers when the service is ordered.
 */
export function createCharge(
  database: MockDatabase,
  details: {
    visit: Visit;
    patient: Patient;
    itemCode: string;
    source: ChargeSource;
  },
): Charge {
  const { visit, patient, itemCode, source } = details;
  const settings = getBillingSettings(database, visit.facilityId);
  const priceItem = database.priceItems.find(
    (item) => item.facilityId === visit.facilityId && item.code === itemCode,
  );
  const amount = priceItem?.price ?? 0;
  const onAccount = database.charges
    .filter(
      (charge) =>
        charge.visitId === visit.id &&
        charge.payer === "account" &&
        isActiveCharge(charge),
    )
    .reduce((sum, charge) => sum + charge.amount, 0);
  const { payer, accountName } = decidePayer(
    visit.visitPayer ?? patient.payer,
    settings.accountLimitPerVisit,
    onAccount,
    amount,
  );
  const now = new Date().toISOString();
  const charge: Charge = {
    id: createId("chg"),
    facilityId: visit.facilityId,
    patientId: patient.id,
    visitId: visit.id,
    visitNumber: visit.visitNumber,
    itemCode,
    source,
    amount,
    isPriceMissing: !priceItem,
    payer,
    accountName,
    status: payer === "account" ? "on_account" : "unpaid",
    createdAt: now,
    paymentId: null,
    reason: "",
    reasonBy: "",
    reasonAt: null,
    refundApprovedBy: "",
    refundApprovedById: "",
    refundId: null,
    updatedAt: now,
  };
  database.charges.push(charge);
  if (!priceItem) {
    recordEvent(database, {
      category: "billing",
      action: "billing.price_missing",
      severity: "warning",
      message: `${itemCode} charged at 0 for ${visit.visitNumber}: no price set`,
      facilityId: visit.facilityId,
    });
  }
  return charge;
}

/**
 * BR-BIL-05: the service was cancelled. Unpaid or on account -> void;
 * paid -> refund due. Waived and finished charges stay as they are.
 */
export function cancelChargesFor(
  database: MockDatabase,
  source: ChargeSource,
  reason: string,
  by: string,
) {
  const now = new Date().toISOString();
  for (const charge of database.charges) {
    if (charge.source.kind !== source.kind || charge.source.id !== source.id) {
      continue;
    }
    if (charge.status === "unpaid" || charge.status === "on_account") {
      Object.assign(charge, {
        status: "void",
        reason,
        reasonBy: by,
        reasonAt: now,
        updatedAt: now,
      });
    } else if (charge.status === "paid") {
      Object.assign(charge, {
        status: "refund_due",
        reason,
        reasonBy: by,
        reasonAt: now,
        updatedAt: now,
      });
      recordEvent(database, {
        category: "billing",
        action: "billing.refund_due",
        severity: "warning",
        message: `${charge.itemCode} for ${charge.visitNumber} was paid, then cancelled: refund of ${charge.amount} due`,
        facilityId: charge.facilityId,
      });
    }
  }
}

/** BR-BIL-03: must this service wait for the cashier? */
export function isPaymentHeld(
  database: MockDatabase,
  visit: Visit,
  source: ChargeSource,
): boolean {
  const settings = getBillingSettings(database, visit.facilityId);
  return needsPaymentFirst(
    settings.paymentRule,
    visit.billing.status === "deferred",
    chargeFor(database, source),
  );
}

/** BR-BIL-03: refuses the service until it is paid, when the facility says so. */
export function assertPaidIfRequired(
  database: MockDatabase,
  visit: Visit,
  source: ChargeSource,
) {
  if (isPaymentHeld(database, visit, source)) {
    throw new Error(englishText("billing.error.paymentFirst"));
  }
}

/* ---------------- Helpers ---------------- */

function requireBilling(
  database: MockDatabase,
  action: "view" | "create" | "edit" | "approve",
) {
  return requireModulePermission(database, "billing", `billing.${action}`);
}

function assertSameVersion(
  item: { updatedAt: string },
  expectedUpdatedAt: string,
) {
  if (item.updatedAt !== expectedUpdatedAt) {
    throw new ApiError(englishText("billing.error.changedMeanwhile"), 409);
  }
}

function findOwnCharge(
  database: MockDatabase,
  facilityId: string,
  chargeId: string,
): Charge {
  const charge = database.charges.find(
    (item) => item.id === chargeId && item.facilityId === facilityId,
  );
  if (!charge) throw new Error(englishText("billing.error.chargeNotFound"));
  return charge;
}

/** "RGH-R-2026-00001": the next number in a series, never reused. */
function nextNumber(
  facilityName: string,
  series: "R" | "RF",
  used: string[],
): string {
  const start = `${getMrnPrefix(facilityName)}-${series}-${new Date().getFullYear()}-`;
  const highest = used
    .filter((number) => number.startsWith(start))
    .map((number) => Number(number.slice(start.length)))
    .reduce((max, value) => Math.max(max, value), 0);
  return `${start}${String(highest + 1).padStart(5, "0")}`;
}

function openShiftOf(
  database: MockDatabase,
  facilityId: string,
  cashierId: string,
): CashShift | undefined {
  return database.cashShifts.find(
    (shift) =>
      shift.facilityId === facilityId &&
      shift.cashierId === cashierId &&
      shift.status === "open",
  );
}

function requireOpenShift(
  database: MockDatabase,
  facilityId: string,
  cashierId: string,
): CashShift {
  const shift = openShiftOf(database, facilityId, cashierId);
  if (!shift) throw new Error(englishText("billing.error.noShift"));
  return shift;
}

/** Totals of a shift: what came in by method, and the cash given back. */
function summariseShift(
  database: MockDatabase,
  shift: CashShift,
): ShiftSummary {
  const payments = database.billPayments.filter(
    (payment) => payment.shiftId === shift.id,
  );
  const totals: Record<PaymentMethod, number> = {
    cash: 0,
    mobile_money: 0,
    card: 0,
  };
  for (const payment of payments) totals[payment.method] += payment.amount;
  const cashRefunds = database.refunds
    .filter((refund) => refund.shiftId === shift.id && refund.method === "cash")
    .reduce((sum, refund) => sum + refund.amount, 0);
  return { ...shift, totals, cashRefunds, paymentCount: payments.length };
}

function billOf(database: MockDatabase, visit: Visit): VisitBill {
  const charges = database.charges
    .filter((charge) => charge.visitId === visit.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const sum = (statuses: Charge["status"][]) =>
    charges
      .filter((charge) => statuses.includes(charge.status))
      .reduce((total, charge) => total + charge.amount, 0);
  return {
    visitId: visit.id,
    visitNumber: visit.visitNumber,
    visitType: visit.type,
    isVisitOpen: visit.status !== "closed",
    isBillingDeferred: visit.billing.status === "deferred",
    patient: database.patients.find((item) => item.id === visit.patientId)!,
    charges,
    payments: database.billPayments
      .filter((payment) => payment.visitId === visit.id)
      .sort((a, b) => a.receivedAt.localeCompare(b.receivedAt)),
    refunds: database.refunds
      .filter((refund) =>
        charges.some((charge) => charge.id === refund.chargeId),
      )
      .sort((a, b) => a.paidOutAt.localeCompare(b.paidOutAt)),
    totals: {
      charged: sum(["unpaid", "paid", "on_account", "waived", "refund_due"]),
      paid: sum(["paid"]),
      onAccount: sum(["on_account"]),
      waived: sum(["waived"]),
      due: sum(["unpaid"]),
      refundDue: sum(["refund_due"]),
    },
  };
}

/* ---------------- Reading ---------------- */

/** The cashier's queue: visits with something to pay or refund, and today's receipts. */
async function getQueue(): Promise<{
  due: BillQueueItem[];
  refunds: BillQueueItem[];
  receiptsToday: Payment[];
}> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility } = requireBilling(database, "view");
  const items: BillQueueItem[] = [];
  const visitIds = new Set(
    database.charges
      .filter(
        (charge) =>
          charge.facilityId === facility.id &&
          (charge.status === "unpaid" || charge.status === "refund_due"),
      )
      .map((charge) => charge.visitId),
  );
  for (const visitId of visitIds) {
    const visit = database.visits.find((item) => item.id === visitId);
    if (!visit) continue;
    const bill = billOf(database, visit);
    const waiting = bill.charges.filter(
      (charge) => charge.status === "unpaid" || charge.status === "refund_due",
    );
    items.push({
      visitId,
      visitNumber: visit.visitNumber,
      visitType: visit.type,
      isVisitOpen: bill.isVisitOpen,
      patient: bill.patient,
      due: bill.totals.due,
      refundDue: bill.totals.refundDue,
      oldestAt: waiting[0]?.createdAt ?? visit.arrivedAt,
      unpaidCount: waiting.filter((charge) => charge.status === "unpaid")
        .length,
    });
  }
  const byAge = (a: BillQueueItem, b: BillQueueItem) =>
    a.oldestAt.localeCompare(b.oldestAt);
  const today = new Date().toDateString();
  return {
    due: items
      .filter((item) => item.due > 0 || item.unpaidCount > 0)
      .sort(byAge),
    refunds: items.filter((item) => item.refundDue > 0).sort(byAge),
    receiptsToday: database.billPayments
      .filter(
        (payment) =>
          payment.facilityId === facility.id &&
          new Date(payment.receivedAt).toDateString() === today,
      )
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)),
  };
}

async function getBill(visitId: string): Promise<VisitBill> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility } = requireBilling(database, "view");
  const visit = database.visits.find(
    (item) => item.id === visitId && item.facilityId === facility.id,
  );
  if (!visit) throw new Error(englishText("billing.error.visitNotFound"));
  return billOf(database, visit);
}

/** The price list: every item, with its price or null when none is set. */
async function getPriceList(): Promise<
  {
    code: string;
    kind: PriceItem["kind"];
    price: number | null;
    updatedAt: string | null;
    updatedBy: string;
  }[]
> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility } = requireBilling(database, "view");
  return listPriceItems().map((item) => {
    const saved = database.priceItems.find(
      (price) => price.facilityId === facility.id && price.code === item.code,
    );
    return {
      ...item,
      price: saved?.price ?? null,
      updatedAt: saved?.updatedAt ?? null,
      updatedBy: saved?.updatedBy ?? "",
    };
  });
}

/** The signed-in cashier's open shift, or null. */
async function getMyShift(): Promise<ShiftSummary | null> {
  await fakeNetworkDelay(200);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "create");
  const shift = openShiftOf(database, facility.id, account.id);
  return shift ? summariseShift(database, shift) : null;
}

/** Every shift, newest first (supervisors). */
async function listShifts(): Promise<ShiftSummary[]> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility } = requireBilling(database, "approve");
  return database.cashShifts
    .filter((shift) => shift.facilityId === facility.id)
    .sort((a, b) => b.openedAt.localeCompare(a.openedAt))
    .slice(0, 100)
    .map((shift) => summariseShift(database, shift));
}

/* ---------------- Shifts ---------------- */

async function openShift(openingFloat: number): Promise<ShiftSummary> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "create");
  if (openShiftOf(database, facility.id, account.id)) {
    throw new Error(englishText("billing.error.shiftOpen"));
  }
  const issue = checkAmount(openingFloat, "openingFloat");
  if (issue) throw new Error(englishText(issue.message, issue.values));
  const now = new Date().toISOString();
  const shift: CashShift = {
    id: createId("shf"),
    facilityId: facility.id,
    cashierId: account.id,
    cashierName: account.fullName,
    openedAt: now,
    openingFloat,
    status: "open",
    closedAt: null,
    expectedCash: null,
    countedCash: null,
    difference: null,
    closeNote: "",
    updatedAt: now,
  };
  database.cashShifts.push(shift);
  recordEvent(database, {
    category: "billing",
    action: "billing.shift_open",
    message: `Cash shift opened by ${account.fullName}, float ${openingFloat}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return summariseShift(database, shift);
}

/** BR-BIL-08: the cashier counts the drawer; the difference is kept. */
async function closeShift(
  shiftId: string,
  countedCash: number,
  note: string,
  expectedUpdatedAt: string,
): Promise<ShiftSummary> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "create");
  const shift = database.cashShifts.find(
    (item) =>
      item.id === shiftId &&
      item.facilityId === facility.id &&
      item.cashierId === account.id,
  );
  if (!shift || shift.status !== "open") {
    throw new Error(englishText("billing.error.noShift"));
  }
  assertSameVersion(shift, expectedUpdatedAt);
  const issue = checkAmount(countedCash, "countedCash");
  if (issue) throw new Error(englishText(issue.message, issue.values));
  const summary = summariseShift(database, shift);
  const expectedCash =
    shift.openingFloat + summary.totals.cash - summary.cashRefunds;
  const difference = countedCash - expectedCash;
  if (difference !== 0 && note.trim().length < 10) {
    throw new Error(englishText("billing.error.differenceNote"));
  }
  const now = new Date().toISOString();
  Object.assign(shift, {
    status: "closed",
    closedAt: now,
    expectedCash,
    countedCash,
    difference,
    closeNote: note.trim(),
    updatedAt: now,
  });
  recordEvent(database, {
    category: "billing",
    action: "billing.shift_close",
    severity: difference === 0 ? "info" : "warning",
    message:
      difference === 0
        ? `Cash shift of ${account.fullName} closed: ${countedCash} counted, as expected`
        : `Cash shift of ${account.fullName} closed: expected ${expectedCash}, counted ${countedCash} (${difference > 0 ? "+" : ""}${difference})`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return summariseShift(database, shift);
}

/* ---------------- Payments ---------------- */

/** BR-BIL-04: whole unpaid self-pay charges of one visit, in the open shift. */
async function takePayment(
  visitId: string,
  input: PaymentInput,
): Promise<Payment> {
  await fakeNetworkDelay(500);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "create");
  const visit = database.visits.find(
    (item) => item.id === visitId && item.facilityId === facility.id,
  );
  if (!visit) throw new Error(englishText("billing.error.visitNotFound"));
  const shift = requireOpenShift(database, facility.id, account.id);

  const ids = [...new Set(input.chargeIds)];
  const charges = ids.map((id) => findOwnCharge(database, facility.id, id));
  // Someone else may have taken this payment meanwhile: status, not version.
  if (
    charges.some(
      (charge) =>
        charge.visitId !== visit.id ||
        charge.status !== "unpaid" ||
        charge.payer !== "self",
    )
  ) {
    throw new ApiError(englishText("billing.error.changedMeanwhile"), 409);
  }
  const total = charges.reduce((sum, charge) => sum + charge.amount, 0);
  const issue = checkPayment({ ...input, chargeIds: ids }, total)[0];
  if (issue) throw new Error(englishText(issue.message, issue.values));

  const now = new Date().toISOString();
  const payment: Payment = {
    id: createId("pay"),
    facilityId: facility.id,
    receiptNumber: nextNumber(
      facility.name,
      "R",
      database.billPayments
        .filter((item) => item.facilityId === facility.id)
        .map((item) => item.receiptNumber),
    ),
    patientId: visit.patientId,
    visitId: visit.id,
    visitNumber: visit.visitNumber,
    chargeIds: ids,
    amount: total,
    method: input.method,
    reference: input.method === "cash" ? "" : input.reference.trim(),
    tendered: input.method === "cash" ? input.tendered : total,
    shiftId: shift.id,
    receivedBy: account.fullName,
    receivedById: account.id,
    receivedAt: now,
  };
  database.billPayments.push(payment);
  for (const charge of charges) {
    Object.assign(charge, {
      status: "paid",
      paymentId: payment.id,
      updatedAt: now,
    });
  }
  recordEvent(database, {
    category: "billing",
    action: "billing.payment",
    message: `Receipt ${payment.receiptNumber}: ${total} by ${input.method} for ${visit.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return payment;
}

/** BR-BIL-06: a supervisor writes off an unpaid self-pay charge. */
async function waiveCharge(
  chargeId: string,
  reason: string,
  expectedUpdatedAt: string,
): Promise<Charge> {
  await fakeNetworkDelay(350);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "approve");
  const charge = findOwnCharge(database, facility.id, chargeId);
  assertSameVersion(charge, expectedUpdatedAt);
  if (charge.status !== "unpaid") {
    throw new Error(englishText("billing.error.notUnpaid"));
  }
  const issue = checkReason(reason);
  if (issue) throw new Error(englishText(issue.message, issue.values));
  const now = new Date().toISOString();
  Object.assign(charge, {
    status: "waived",
    reason: reason.trim(),
    reasonBy: account.fullName,
    reasonAt: now,
    updatedAt: now,
  });
  recordEvent(database, {
    category: "billing",
    action: "billing.waive",
    severity: "warning",
    message: `${charge.itemCode} of ${charge.amount} waived for ${charge.visitNumber} by ${account.fullName}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return charge;
}

/** BR-BIL-07, step 1: a supervisor approves giving the money back. */
async function approveRefund(
  chargeId: string,
  reason: string,
  expectedUpdatedAt: string,
): Promise<Charge> {
  await fakeNetworkDelay(350);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "approve");
  const charge = findOwnCharge(database, facility.id, chargeId);
  assertSameVersion(charge, expectedUpdatedAt);
  if (charge.status !== "refund_due" || charge.refundApprovedBy) {
    throw new Error(englishText("billing.error.notRefundDue"));
  }
  const issue = checkReason(reason);
  if (issue) throw new Error(englishText(issue.message, issue.values));
  Object.assign(charge, {
    refundApprovedBy: account.fullName,
    refundApprovedById: account.id,
    reason: `${charge.reason} — ${reason.trim()}`,
    updatedAt: new Date().toISOString(),
  });
  recordEvent(database, {
    category: "billing",
    action: "billing.refund_approve",
    severity: "warning",
    message: `Refund of ${charge.amount} for ${charge.visitNumber} approved by ${account.fullName}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return charge;
}

/** BR-BIL-07, step 2: a cashier (not the approver) pays it out from the open shift. */
async function payRefund(
  chargeId: string,
  method: PaymentMethod,
  reference: string,
  expectedUpdatedAt: string,
): Promise<Refund> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "create");
  const charge = findOwnCharge(database, facility.id, chargeId);
  assertSameVersion(charge, expectedUpdatedAt);
  if (charge.status !== "refund_due" || !charge.refundApprovedBy) {
    throw new Error(englishText("billing.error.refundNotApproved"));
  }
  // Two people: whoever approved the refund can't also pay it out.
  if (charge.refundApprovedById === account.id) {
    throw new Error(englishText("billing.error.sameApprover"));
  }
  if (!PAYMENT_METHODS.includes(method)) {
    throw new Error(englishText("billing.rule.method"));
  }
  if (method !== "cash" && !REFERENCE_PATTERN.test(reference.trim())) {
    throw new Error(englishText("billing.rule.reference"));
  }
  const shift = requireOpenShift(database, facility.id, account.id);
  if (method === "cash") {
    const summary = summariseShift(database, shift);
    const inDrawer =
      shift.openingFloat + summary.totals.cash - summary.cashRefunds;
    if (inDrawer < charge.amount) {
      throw new Error(englishText("billing.error.notEnoughCash"));
    }
  }
  const now = new Date().toISOString();
  const refund: Refund = {
    id: createId("rfd"),
    facilityId: facility.id,
    refundNumber: nextNumber(
      facility.name,
      "RF",
      database.refunds
        .filter((item) => item.facilityId === facility.id)
        .map((item) => item.refundNumber),
    ),
    chargeId: charge.id,
    paymentId: charge.paymentId ?? "",
    patientId: charge.patientId,
    visitNumber: charge.visitNumber,
    amount: charge.amount,
    method,
    reference: method === "cash" ? "" : reference.trim(),
    reason: charge.reason,
    approvedBy: charge.refundApprovedBy,
    shiftId: shift.id,
    paidOutBy: account.fullName,
    paidOutAt: now,
  };
  database.refunds.push(refund);
  Object.assign(charge, {
    status: "refunded",
    refundId: refund.id,
    updatedAt: now,
  });
  recordEvent(database, {
    category: "billing",
    action: "billing.refund",
    severity: "warning",
    message: `Refund ${refund.refundNumber}: ${refund.amount} by ${method} for ${charge.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return refund;
}

/* ---------------- Prices and settings ---------------- */

/** BR-BIL-09: sets one price; new charges use it, old ones keep theirs. */
async function setPrice(code: string, price: number): Promise<void> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, account } = requireBilling(database, "edit");
  if (!isKnownItem(code)) {
    throw new Error(englishText("billing.error.unknownItem"));
  }
  const issue = checkPrice(price);
  if (issue) throw new Error(englishText(issue.message, issue.values));
  const now = new Date().toISOString();
  const saved = database.priceItems.find(
    (item) => item.facilityId === facility.id && item.code === code,
  );
  const old = saved?.price;
  if (saved) {
    Object.assign(saved, {
      price,
      updatedAt: now,
      updatedBy: account.fullName,
    });
  } else {
    database.priceItems.push({
      facilityId: facility.id,
      code,
      kind: listPriceItems().find((item) => item.code === code)!.kind,
      price,
      updatedAt: now,
      updatedBy: account.fullName,
    });
  }
  recordEvent(database, {
    category: "billing",
    action: "billing.price",
    message:
      old === undefined
        ? `Price of ${code} set to ${price}`
        : `Price of ${code} changed from ${old} to ${price}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
}

/** BR-BIL-10: the facility's currency, payment rule and account limit. */
async function updateSettings(settings: BillingSettings): Promise<void> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility } = requireModulePermission(
    database,
    "billing",
    "settings.edit",
  );
  if (!CURRENCIES.includes(settings.currency)) {
    throw new Error(englishText("billing.error.currency"));
  }
  if (!PAYMENT_RULES.includes(settings.paymentRule)) {
    throw new Error(englishText("billing.error.paymentRule"));
  }
  const issue = checkAmount(settings.accountLimitPerVisit, "limit");
  if (issue) throw new Error(englishText(issue.message, issue.values));
  const record = database.facilities.find((item) => item.id === facility.id)!;
  const before = record.billing;
  record.billing = { ...settings };
  if (before.paymentRule !== settings.paymentRule) {
    recordEvent(database, {
      category: "billing",
      action: "billing.payment_rule",
      severity: "warning",
      message: `${record.name}: payment rule changed from ${before.paymentRule} to ${settings.paymentRule}`,
      facilityId: facility.id,
    });
  }
  if (
    before.currency !== settings.currency ||
    before.accountLimitPerVisit !== settings.accountLimitPerVisit
  ) {
    recordEvent(database, {
      category: "billing",
      action: "billing.settings",
      message: `${record.name}: currency ${settings.currency}, account limit per visit ${settings.accountLimitPerVisit}`,
      facilityId: facility.id,
    });
  }
  writeMockDb(database);
}

export const billingMock = {
  getQueue,
  getBill,
  getPriceList,
  getMyShift,
  listShifts,
  openShift,
  closeShift,
  takePayment,
  waiveCharge,
  approveRefund,
  payRefund,
  setPrice,
  updateSettings,
};
