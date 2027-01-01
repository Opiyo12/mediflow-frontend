import type { Patient } from "@/features/facility/patients/types";

/*
  Billing: prices, charges, payments, refunds and cashier shifts.
  Modelled on how hospital systems bill (Bahmni/Odoo, KenyaEMR billing):
  every service creates a charge when it is ordered, the cashier takes
  payment against charges, and each shift's cash is counted at the end.
  Amounts are whole units of the facility's currency (UGX, KES...).
*/

/** When cash patients pay (BR-BIL-03), chosen by each facility in Settings. */
export type PaymentRule = "before_service" | "at_end";

export interface BillingSettings {
  /** ISO 4217 code, e.g. "UGX". */
  currency: string;
  paymentRule: PaymentRule;
  /** Insurance / company: the most a visit may put on account. 0 = no limit. */
  accountLimitPerVisit: number;
}

/** What a price list item is for. */
export type PriceItemKind = "service" | "lab";

/** One line of the price list, per facility. */
export interface PriceItem {
  facilityId: string;
  /** "CONSULT_NEW", "EMERGENCY", or "LAB_FBC" for a laboratory test. */
  code: string;
  kind: PriceItemKind;
  /** Whole units; 0 = free, on purpose. */
  price: number;
  updatedAt: string;
  updatedBy: string;
}

/** Who pays a charge: the patient (cash) or their insurer / company (on account). */
export type ChargePayer = "self" | "account";

/**
 * unpaid      the patient owes it (self-pay)
 * paid        paid at the cashier
 * on_account  billed to the insurer or company
 * waived      written off by a supervisor, with a reason
 * void        cancelled before payment (the service was cancelled)
 * refund_due  paid, then the service was cancelled: money to give back
 * refunded    the refund was paid out
 */
export type ChargeStatus =
  | "unpaid"
  | "paid"
  | "on_account"
  | "waived"
  | "void"
  | "refund_due"
  | "refunded";

/** What created the charge, so it can follow the service (cancelled, done). */
export interface ChargeSource {
  kind: "visit" | "lab_order";
  id: string;
}

export interface Charge {
  id: string;
  facilityId: string;
  patientId: string;
  visitId: string;
  visitNumber: string;
  /** The price list code, e.g. "LAB_FBC". */
  itemCode: string;
  source: ChargeSource;
  amount: number;
  /** No price was set when it was charged: billing must look at it. */
  isPriceMissing: boolean;
  payer: ChargePayer;
  /** The insurer or company, for "account". */
  accountName: string;
  status: ChargeStatus;
  createdAt: string;
  paymentId: string | null;
  /** Waiver, void or refund: why, who and when. */
  reason: string;
  reasonBy: string;
  reasonAt: string | null;
  /** A refund approved by a supervisor, waiting for the cashier to pay it out. */
  refundApprovedBy: string;
  refundApprovedById: string;
  refundId: string | null;
  updatedAt: string;
}

export type PaymentMethod = "cash" | "mobile_money" | "card";

export interface Payment {
  id: string;
  facilityId: string;
  /** "RGH-R-2026-00001", never reused. */
  receiptNumber: string;
  patientId: string;
  visitId: string;
  visitNumber: string;
  chargeIds: string[];
  amount: number;
  method: PaymentMethod;
  /** Mobile money transaction code or card slip number. "" for cash. */
  reference: string;
  /** Cash handed over; the change is tendered - amount. */
  tendered: number;
  shiftId: string;
  receivedBy: string;
  receivedById: string;
  receivedAt: string;
}

export interface Refund {
  id: string;
  facilityId: string;
  /** "RGH-RF-2026-00001", never reused. */
  refundNumber: string;
  chargeId: string;
  paymentId: string;
  patientId: string;
  visitNumber: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  reason: string;
  approvedBy: string;
  shiftId: string;
  paidOutBy: string;
  paidOutAt: string;
}

/** A cashier's working period: cash in the drawer is counted at the end (BR-BIL-08). */
export interface CashShift {
  id: string;
  facilityId: string;
  cashierId: string;
  cashierName: string;
  openedAt: string;
  openingFloat: number;
  status: "open" | "closed";
  closedAt: string | null;
  /** float + cash received - cash refunded */
  expectedCash: number | null;
  countedCash: number | null;
  /** counted - expected: below 0 = cash missing. */
  difference: number | null;
  closeNote: string;
  updatedAt: string;
}

/** A shift with its totals, as the screens show it. */
export interface ShiftSummary extends CashShift {
  totals: Record<PaymentMethod, number>;
  cashRefunds: number;
  paymentCount: number;
}

/** A visit's bill: all its charges, with the totals. */
export interface VisitBill {
  visitId: string;
  visitNumber: string;
  visitType: "emergency" | "outpatient";
  isVisitOpen: boolean;
  isBillingDeferred: boolean;
  patient: Patient;
  charges: Charge[];
  payments: Payment[];
  refunds: Refund[];
  totals: {
    charged: number;
    paid: number;
    onAccount: number;
    waived: number;
    /** Unpaid self-pay charges. */
    due: number;
    refundDue: number;
  };
}

/** A line of the cashier's queue: a visit with something to settle. */
export interface BillQueueItem {
  visitId: string;
  visitNumber: string;
  visitType: "emergency" | "outpatient";
  isVisitOpen: boolean;
  patient: Patient;
  due: number;
  refundDue: number;
  /** Oldest unpaid charge, for the order of the queue. */
  oldestAt: string;
  unpaidCount: number;
}

export interface PaymentInput {
  chargeIds: string[];
  method: PaymentMethod;
  reference: string;
  /** Cash only: what the patient handed over. */
  tendered: number;
}
