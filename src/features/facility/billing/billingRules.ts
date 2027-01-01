import { LAB_CATALOG } from "@/features/facility/laboratory/labCatalog";
import type { TranslationKey, TranslationValues } from "@/i18n";
import type {
  BillingSettings,
  ShiftSummary,
  Charge,
  PaymentInput,
  PaymentMethod,
  PaymentRule,
  PriceItemKind,
} from "./types";

/*
  ================================================================
  BILLING: BUSINESS RULES
  ================================================================
  Money control for the facility's director: nothing a patient receives goes
  unbilled, nothing is handed out unpaid (when the facility says so), every
  shilling taken or given back has a numbered receipt, and every shift's cash
  is counted.

  BR-BIL-01  Every billable service creates a CHARGE when it is ordered or
             started: OPD consultation (new or follow-up) at check-in, the
             emergency attendance when the visit starts, each laboratory test
             when ordered. The price is taken from the price list at that
             moment; later price changes don't touch existing charges. A
             service with no price is still charged (0), flagged "price
             missing" and audited, so billing can see it. Care is never held
             up by a missing price.
  BR-BIL-02  Who pays: a cash visit -> the patient (self). Insurance or company
             -> on account (billed to them), up to the facility's limit per
             visit (0 = no limit); a charge that would pass the limit is
             self-pay. Emergency charges use the patient's usual payer.
  BR-BIL-03  The facility's payment rule (Settings):
               before_service: for a standard visit (not emergency), the
               consultation can't start and a specimen can't be collected
               until its charge is CLEARED (paid, on account or waived);
               at_end: care isn't held up; unpaid bills wait at the cashier.
             Emergency visits are never held up (billing deferred, BR-EMG-05).
  BR-BIL-04  A payment needs the cashier's OPEN SHIFT. Whole charges are paid
             (no part payments): unpaid, self-pay charges of ONE visit.
             Methods: cash (amount handed over >= total; change shown),
             mobile money or card (a transaction reference of 4-30 letters or
             digits). Each payment gets a receipt number, never reused.
  BR-BIL-05  Charges are never deleted. When a service is cancelled: unpaid ->
             void (with the reason); paid -> refund due; on account -> void.
  BR-BIL-06  A WAIVER (billing.approve) writes off an unpaid self-pay charge,
             with a reason of at least 10 characters. Audited as a warning.
  BR-BIL-07  A REFUND is approved by a supervisor (billing.approve, reason 10+
             characters), then paid out by a cashier in an open shift, the way
             it was paid (cash from the drawer, or a mobile money / card
             reference). It gets its own number. The person who approves can't
             pay it out, so two people are always involved.
  BR-BIL-08  SHIFTS: one open shift per cashier, with an opening float (>= 0).
             Closing: the cashier enters the counted cash; expected = float +
             cash received - cash refunded; the difference is kept. A
             difference needs a note and is audited as a warning. A closed
             shift never changes.
  BR-BIL-09  PRICE LIST (billing.edit): whole numbers from 0 (free, on purpose)
             to 100,000,000. Changes are audited with the old and new price.
  BR-BIL-10  Settings (settings.edit): currency, payment rule, account limit.
             Changing the payment rule is audited as a warning.
  BR-BIL-11  Every change checks the version (409 when someone saved first).
             The audit log carries receipt, visit and refund numbers and
             amounts, never patient names or clinical details.
  BR-BIL-12  The server checks every rule again, for the caller's facility only.
  ================================================================
*/

export const PAYMENT_RULES: PaymentRule[] = ["before_service", "at_end"];
export const PAYMENT_METHODS: PaymentMethod[] = [
  "cash",
  "mobile_money",
  "card",
];

/** East and Central African currencies first (Uganda first), then the common ones. */
export const CURRENCIES = [
  "UGX",
  "KES",
  "TZS",
  "RWF",
  "BIF",
  "CDF",
  "XAF",
  "XOF",
  "ETB",
  "SSP",
  "USD",
  "EUR",
];

/** The usual currency of a facility's country, for a new facility. */
export function currencyForCountry(country: string): string {
  const byCountry: Record<string, string> = {
    Kenya: "KES",
    Uganda: "UGX",
    Tanzania: "TZS",
    Rwanda: "RWF",
    Burundi: "BIF",
    "DR Congo": "CDF",
    Cameroon: "XAF",
    Senegal: "XOF",
    "Côte d'Ivoire": "XOF",
    Ethiopia: "ETB",
    "South Sudan": "SSP",
  };
  return byCountry[country] ?? "USD";
}

export const DEFAULT_BILLING_SETTINGS: BillingSettings = {
  currency: "UGX",
  paymentRule: "before_service",
  accountLimitPerVisit: 0,
};

export const MAX_PRICE = 100_000_000;
export const REASON_MIN_LENGTH = 10;
export const REFERENCE_PATTERN = /^[A-Za-z0-9-]{4,30}$/;

/* ---------------- The price list items ---------------- */

/** The services that are not laboratory tests. */
export const SERVICE_ITEMS = [
  "CONSULT_NEW",
  "CONSULT_FOLLOWUP",
  "EMERGENCY",
] as const;

/** "LAB_FBC" for the laboratory test "FBC". */
export function labItemCode(testCode: string): string {
  return `LAB_${testCode}`;
}

/** Every item a facility can price, in the order of the price list. */
export function listPriceItems(): { code: string; kind: PriceItemKind }[] {
  return [
    ...SERVICE_ITEMS.map((code) => ({ code, kind: "service" as const })),
    ...LAB_CATALOG.map((test) => ({
      code: labItemCode(test.code),
      kind: "lab" as const,
    })),
  ];
}

export function isKnownItem(code: string): boolean {
  return listPriceItems().some((item) => item.code === code);
}

/* ---------------- Charges ---------------- */

/** Paid, on account or waived: the service may go ahead (BR-BIL-03). */
export function isCleared(charge: Pick<Charge, "status">): boolean {
  return (
    charge.status === "paid" ||
    charge.status === "on_account" ||
    charge.status === "waived"
  );
}

/** Still counts on the bill (not cancelled). */
export function isActiveCharge(charge: Pick<Charge, "status">): boolean {
  return charge.status !== "void" && charge.status !== "refunded";
}

/**
 * BR-BIL-03: must this service wait for payment? Only when the facility
 * asks for payment before service, the visit isn't an emergency (deferred)
 * and the charge isn't cleared.
 */
export function needsPaymentFirst(
  rule: PaymentRule,
  isBillingDeferred: boolean,
  charge: Pick<Charge, "status"> | undefined,
): boolean {
  if (rule !== "before_service" || isBillingDeferred || !charge) return false;
  return !isCleared(charge);
}

/* ---------------- Checks ---------------- */

export interface BillingIssue {
  field: string;
  message: TranslationKey;
  values?: TranslationValues;
}

export function checkPrice(price: number): BillingIssue | null {
  if (!Number.isInteger(price) || price < 0 || price > MAX_PRICE) {
    return {
      field: "price",
      message: "billing.rule.price",
      values: { max: MAX_PRICE.toLocaleString("en") },
    };
  }
  return null;
}

/** BR-BIL-04: the payment form. `total` is the sum of the chosen charges. */
export function checkPayment(
  input: PaymentInput,
  total: number,
): BillingIssue[] {
  const issues: BillingIssue[] = [];
  if (input.chargeIds.length === 0) {
    issues.push({ field: "charges", message: "billing.rule.noCharges" });
  }
  if (!PAYMENT_METHODS.includes(input.method)) {
    issues.push({ field: "method", message: "billing.rule.method" });
  } else if (input.method === "cash") {
    if (!Number.isInteger(input.tendered) || input.tendered < total) {
      issues.push({ field: "tendered", message: "billing.rule.tendered" });
    }
  } else if (!REFERENCE_PATTERN.test(input.reference.trim())) {
    issues.push({ field: "reference", message: "billing.rule.reference" });
  }
  return issues;
}

export function checkReason(reason: string): BillingIssue | null {
  return reason.trim().length < REASON_MIN_LENGTH
    ? {
        field: "reason",
        message: "billing.rule.reason",
        values: { min: REASON_MIN_LENGTH },
      }
    : null;
}

export function checkAmount(
  amount: number,
  field: string,
): BillingIssue | null {
  return !Number.isInteger(amount) || amount < 0 || amount > MAX_PRICE
    ? { field, message: "billing.rule.amount" }
    : null;
}

/**
 * BR-BIL-02: who pays a new charge. Cash -> the patient. Insurance or
 * company -> on account, unless it would pass the visit's limit.
 */
export function decidePayer(
  payer: { category: "cash" | "insurance" | "corporate"; name: string },
  accountLimitPerVisit: number,
  alreadyOnAccount: number,
  amount: number,
): { payer: "self" | "account"; accountName: string } {
  if (payer.category === "cash") return { payer: "self", accountName: "" };
  const passesLimit =
    accountLimitPerVisit > 0 &&
    alreadyOnAccount + amount > accountLimitPerVisit;
  return passesLimit
    ? { payer: "self", accountName: "" }
    : { payer: "account", accountName: payer.name };
}

/** BR-BIL-08: cash that should be in the drawer now. */
export function expectedCashOf(
  shift: Pick<ShiftSummary, "openingFloat" | "totals" | "cashRefunds">,
): number {
  return shift.openingFloat + shift.totals.cash - shift.cashRefunds;
}
