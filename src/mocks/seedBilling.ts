import {
  decidePayer,
  labItemCode,
} from "@/features/facility/billing/billingRules";
import type {
  CashShift,
  Charge,
  PriceItem,
} from "@/features/facility/billing/types";
import { SEED_LAB_ORDERS } from "./seedLabOrders";
import { SEED_PATIENTS } from "./seedPatients";
import { SEED_VISITS } from "./seedVisits";

/*
  Demo billing: Riverside's price list (Uganda shillings) and the charges of
  the demo visits and laboratory orders, worked out with the same rules as the
  server (BR-BIL-01, 02). Hillcrest gets the services only; its other items
  show "No price" on the price list.
*/

const PRICED_AT = "2026-12-01T08:00:00.000Z";

const RIVERSIDE_PRICES: Record<string, number> = {
  CONSULT_NEW: 20000,
  CONSULT_FOLLOWUP: 10000,
  EMERGENCY: 30000,
  [labItemCode("MRDT")]: 5000,
  [labItemCode("BS")]: 5000,
  [labItemCode("FBC")]: 15000,
  [labItemCode("HB")]: 5000,
  [labItemCode("RBG")]: 5000,
  [labItemCode("URINALYSIS")]: 5000,
  [labItemCode("HIV")]: 0,
  [labItemCode("HCG")]: 5000,
  [labItemCode("CREA")]: 15000,
  [labItemCode("ALT")]: 15000,
  [labItemCode("NA")]: 15000,
  [labItemCode("K")]: 15000,
  [labItemCode("HBSAG")]: 10000,
  [labItemCode("RPR")]: 8000,
  [labItemCode("SICKLING")]: 10000,
  [labItemCode("STOOL")]: 5000,
};

function prices(facilityId: string, list: Record<string, number>): PriceItem[] {
  return Object.entries(list).map(([code, price]) => ({
    facilityId,
    code,
    kind: code.startsWith("LAB_") ? "lab" : "service",
    price,
    updatedAt: PRICED_AT,
    updatedBy: "Grace Miller",
  }));
}

export const SEED_PRICE_ITEMS: PriceItem[] = [
  ...prices("fac-riverside", RIVERSIDE_PRICES),
  ...prices("fac-hillcrest", {
    CONSULT_NEW: 15000,
    CONSULT_FOLLOWUP: 8000,
    EMERGENCY: 25000,
  }),
];

/** One charge, priced and assigned like the server does. */
function seedCharge(
  id: string,
  visitId: string,
  itemCode: string,
  source: Charge["source"],
  onAccountSoFar: number,
): Charge {
  const visit = SEED_VISITS.find((item) => item.id === visitId)!;
  const patient = SEED_PATIENTS.find((item) => item.id === visit.patientId)!;
  const amount = RIVERSIDE_PRICES[itemCode] ?? 0;
  const { payer, accountName } = decidePayer(
    visit.visitPayer ?? patient.payer,
    0,
    onAccountSoFar,
    amount,
  );
  return {
    id,
    facilityId: visit.facilityId,
    patientId: patient.id,
    visitId: visit.id,
    visitNumber: visit.visitNumber,
    itemCode,
    source,
    amount,
    isPriceMissing: false,
    payer,
    accountName,
    status: payer === "account" ? "on_account" : "unpaid",
    createdAt: visit.arrivedAt,
    paymentId: null,
    reason: "",
    reasonBy: "",
    reasonAt: null,
    refundApprovedBy: "",
    refundApprovedById: "",
    refundId: null,
    updatedAt: visit.arrivedAt,
  };
}

function labCharge(id: string, orderId: string): Charge {
  const order = SEED_LAB_ORDERS.find((item) => item.id === orderId)!;
  const charge = seedCharge(
    id,
    order.visitId,
    labItemCode(order.testCode),
    { kind: "lab_order", id: order.id },
    0,
  );
  return { ...charge, createdAt: order.orderedAt, updatedAt: order.orderedAt };
}

export const SEED_CHARGES: Charge[] = [
  // Emergency attendance (billing deferred: care first, BR-EMG-05)
  seedCharge(
    "chg-r1",
    "vis-r1",
    "EMERGENCY",
    { kind: "visit", id: "vis-r1" },
    0,
  ),
  seedCharge(
    "chg-r2",
    "vis-r2",
    "EMERGENCY",
    { kind: "visit", id: "vis-r2" },
    0,
  ),
  // OPD consultations: Mercy is insured (on account); Brian pays cash
  seedCharge(
    "chg-r3",
    "vis-r3",
    "CONSULT_FOLLOWUP",
    { kind: "visit", id: "vis-r3" },
    0,
  ),
  seedCharge(
    "chg-r4",
    "vis-r4",
    "CONSULT_NEW",
    { kind: "visit", id: "vis-r4" },
    0,
  ),
  // The demo laboratory orders
  labCharge("chg-r5", "lab-r1"),
  labCharge("chg-r6", "lab-r2"),
];

export const SEED_CASH_SHIFTS: CashShift[] = [];
