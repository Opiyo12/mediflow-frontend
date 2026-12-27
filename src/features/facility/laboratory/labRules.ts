import type { TranslationKey, TranslationValues } from "@/i18n";
import type { Patient } from "@/features/facility/patients/types";
import { getAge } from "@/features/facility/patients/utils/age";
import type {
  CriticalCallInput,
  LabOrder,
  LabParameter,
  LabPriority,
  LabTest,
  NumericParameter,
  RejectionReason,
  ResultFlag,
  ResultInput,
  ResultValue,
} from "./types";

/*
  ================================================================
  LABORATORY: BUSINESS RULES
  ================================================================
  Flow: ordered -> specimen collected -> results entered -> verified and
  released -> seen by the clinician. Modelled on HL7 FHIR (ServiceRequest,
  Specimen, Observation, DiagnosticReport) and common laboratory practice
  (ISO 15189, critical-result read-back).

  BR-LAB-01  Tests are ordered for an OPEN visit by a clinician: laboratory.create
             AND, for an outpatient visit, opd.approve (emergency: emergency.edit).
             The Laboratory module must be on for the facility.
  BR-LAB-02  One order per test, from the catalogue. The same test can't be
             ordered twice on a visit while one is still pending. A test for one
             sex only (pregnancy test) is refused for the other sex.
  BR-LAB-03  Priority STAT, urgent or routine. The worklist shows STAT first, then
             urgent, then routine, oldest first. Turnaround targets: STAT 1 hour,
             urgent 4 hours, routine 24 hours; late orders are flagged.
  BR-LAB-04  Collecting the specimen gives it a new accession (lab) number:
             facility initials, year and a sequence, never reused. The label
             carries the accession number (and its QR code), never the name alone.
  BR-LAB-05  A specimen that can't be used is rejected with a reason (haemolysed,
             clotted, insufficient, unlabelled, wrong container, leaked). The
             order goes back to "awaiting specimen"; a new specimen gets a new number.
  BR-LAB-06  Results: every required value entered; numbers possible, with the
             test's decimals ("5,4" is read as 5.4); choices from the list. The
             server works out the flags from the patient's sex and age:
             L / H outside the normal range, LL / HH beyond the critical limit,
             A for an abnormal choice. Results can be re-entered until verified.
  BR-LAB-07  Verification (laboratory.approve) releases the results. The person
             who entered them can't verify them, unless the facility allows
             self-verification; a self-verified report is marked and audited.
  BR-LAB-08  A critical result (LL / HH) is released only with the call documented:
             who was told, how (phone or in person), when (not in the future, not
             before the results were entered) and that they read it back.
  BR-LAB-09  Clinicians see released results only, and mark them as seen.
  BR-LAB-10  A released result is never overwritten. A correction needs
             laboratory.approve and a reason (at least 10 characters); the old
             values are kept, the clinician must see it again, and a critical
             value needs a new documented call.
  BR-LAB-11  An order is cancelled only before results are entered, with a reason
             (at least 5 characters), by the clinician or the laboratory.
  BR-LAB-12  When a visit is closed without a signed consultation (left without
             being seen, emergency close), orders still awaiting a specimen are
             cancelled. After a consultation is signed, orders stay valid: the
             patient can still go to the laboratory.
  BR-LAB-13  Signing a consultation while results are not yet released needs the
             clinician's confirmation.
  BR-LAB-14  Every change checks the version (409 when someone saved first). The
             audit log records accession and visit numbers and test codes,
             never names or result values.
  BR-LAB-15  The server checks every rule again, for the caller's facility only.
             Merging a temporary record moves its orders too.
  ================================================================
*/

export const LAB_PRIORITIES: LabPriority[] = ["stat", "urgent", "routine"];

/** BR-LAB-03: minutes from ordering to released results. */
export const TURNAROUND_MINUTES: Record<LabPriority, number> = {
  stat: 60,
  urgent: 240,
  routine: 1440,
};

export const REJECTION_REASONS: RejectionReason[] = [
  "haemolysed",
  "clotted",
  "insufficient",
  "unlabelled",
  "wrongContainer",
  "leaked",
];

export const CANCEL_REASON_MIN_LENGTH = 5;
export const CORRECTION_REASON_MIN_LENGTH = 10;
export const CLINICAL_NOTE_MAX_LENGTH = 300;
export const RESULT_TEXT_MAX_LENGTH = 500;

/** Waiting for the laboratory or the verifier (not released, not cancelled). */
export function isPending(order: Pick<LabOrder, "status">): boolean {
  return (
    order.status === "ordered" ||
    order.status === "collected" ||
    order.status === "resulted"
  );
}

/** BR-LAB-03: STAT first, then urgent, then routine; oldest first. */
export function compareLabOrders(
  a: Pick<LabOrder, "priority" | "orderedAt">,
  b: Pick<LabOrder, "priority" | "orderedAt">,
): number {
  const byPriority =
    LAB_PRIORITIES.indexOf(a.priority) - LAB_PRIORITIES.indexOf(b.priority);
  return byPriority !== 0 ? byPriority : a.orderedAt.localeCompare(b.orderedAt);
}

/** BR-LAB-03: past its turnaround target and not released yet. */
export function isLate(
  order: Pick<LabOrder, "status" | "priority" | "orderedAt">,
  now = Date.now(),
): boolean {
  const minutes = (now - new Date(order.orderedAt).getTime()) / 60_000;
  return isPending(order) && minutes > TURNAROUND_MINUTES[order.priority];
}

/** BR-LAB-02: a test for one sex only can't be ordered for the other. */
export function canOrderFor(test: LabTest, patient: Pick<Patient, "sex">) {
  return !test.onlyForSex || patient.sex !== otherSex(test.onlyForSex);
}

function otherSex(sex: "female" | "male") {
  return sex === "female" ? "male" : "female";
}

/** The normal range for this patient: the first that fits their sex and age. */
export function pickRange(
  parameter: NumericParameter,
  patient: Pick<Patient, "sex" | "dateOfBirth">,
) {
  const age = patient.dateOfBirth === "" ? null : getAge(patient.dateOfBirth);
  return parameter.ranges.find(
    (range) =>
      (!range.sex || range.sex === patient.sex) &&
      (range.minAgeYears === undefined ||
        (age !== null && age >= range.minAgeYears)) &&
      (range.maxAgeYears === undefined ||
        (age !== null && age < range.maxAgeYears)),
  );
}

/** BR-LAB-06: the flag of one number. */
export function flagNumber(
  value: number,
  parameter: NumericParameter,
  patient: Pick<Patient, "sex" | "dateOfBirth">,
): ResultFlag {
  if (parameter.criticalLow !== undefined && value < parameter.criticalLow) {
    return "LL";
  }
  if (parameter.criticalHigh !== undefined && value > parameter.criticalHigh) {
    return "HH";
  }
  const range = pickRange(parameter, patient);
  if (!range) return "";
  if (value < range.low) return "L";
  if (value > range.high) return "H";
  return "";
}

export function isCritical(flag: ResultFlag): boolean {
  return flag === "LL" || flag === "HH";
}

export function hasCriticalResult(results: ResultValue[]): boolean {
  return results.some((result) => isCritical(result.flag));
}

export interface LabIssue {
  /** A parameter code, or "notifiedName", "notifiedAt", "isReadBack". */
  field: string;
  message: TranslationKey;
  values?: TranslationValues;
}

/** "5,4" -> 5.4; anything that isn't a plain number -> NaN. */
function readNumber(text: string): number {
  const value = text.trim().replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : NaN;
}

function decimalsOf(text: string): number {
  const value = text.trim().replace(",", ".");
  return value.includes(".") ? value.split(".")[1].length : 0;
}

function checkValue(parameter: LabParameter, text: string): LabIssue | null {
  const value = text.trim();
  if (value === "") {
    return parameter.kind === "text"
      ? null
      : { field: parameter.code, message: "lab.rule.valueRequired" };
  }
  if (parameter.kind === "choice") {
    return parameter.choices.includes(value)
      ? null
      : { field: parameter.code, message: "lab.rule.choice" };
  }
  if (parameter.kind === "text") {
    return value.length > RESULT_TEXT_MAX_LENGTH
      ? {
          field: parameter.code,
          message: "lab.rule.tooLong",
          values: { max: RESULT_TEXT_MAX_LENGTH },
        }
      : null;
  }
  const number = readNumber(value);
  if (Number.isNaN(number)) {
    return { field: parameter.code, message: "lab.rule.number" };
  }
  if (decimalsOf(value) > parameter.decimals) {
    return {
      field: parameter.code,
      message: "lab.rule.decimals",
      values: { decimals: parameter.decimals },
    };
  }
  if (number < parameter.possibleMin || number > parameter.possibleMax) {
    return {
      field: parameter.code,
      message: "lab.rule.impossible",
      values: {
        min: parameter.possibleMin,
        max: parameter.possibleMax,
        unit: parameter.unit,
      },
    };
  }
  return null;
}

/** "12 – 15.5" for the patient, or "" when there is no range. */
export function rangeText(
  parameter: LabParameter,
  patient: Pick<Patient, "sex" | "dateOfBirth">,
): string {
  if (parameter.kind !== "numeric") return "";
  const range = pickRange(parameter, patient);
  return range ? `${range.low} – ${range.high}` : "";
}

/**
 * BR-LAB-06: checks the typed values and, when they are all fine, turns them
 * into results with their flags. Used by the form (to help) and the server.
 */
export function checkResults(
  test: LabTest,
  input: ResultInput,
  patient: Pick<Patient, "sex" | "dateOfBirth">,
): { issues: LabIssue[]; results: ResultValue[] } {
  const issues = test.parameters
    .map((parameter) => checkValue(parameter, input[parameter.code] ?? ""))
    .filter((issue): issue is LabIssue => issue !== null);
  if (issues.length > 0) return { issues, results: [] };

  const results = test.parameters.map((parameter): ResultValue => {
    const value = (input[parameter.code] ?? "").trim();
    let flag: ResultFlag = "";
    if (parameter.kind === "numeric") {
      flag = flagNumber(readNumber(value), parameter, patient);
    } else if (
      parameter.kind === "choice" &&
      parameter.abnormal.includes(value)
    ) {
      flag = "A";
    }
    return {
      parameterCode: parameter.code,
      // Numbers are stored the same way whatever was typed ("5,4" -> "5.4").
      value: parameter.kind === "numeric" ? value.replace(",", ".") : value,
      flag,
      rangeText: rangeText(parameter, patient),
    };
  });
  return { issues: [], results };
}

/** BR-LAB-08: the documented call about a critical result. */
export function checkCriticalCall(
  call: CriticalCallInput | null,
  resultedAt: string,
  now = new Date(),
): LabIssue[] {
  if (!call)
    return [{ field: "notifiedName", message: "lab.rule.callRequired" }];
  const issues: LabIssue[] = [];
  if (call.notifiedName.trim().length < 3) {
    issues.push({ field: "notifiedName", message: "lab.rule.notifiedName" });
  }
  if (call.method !== "phone" && call.method !== "in_person") {
    issues.push({ field: "method", message: "lab.rule.method" });
  }
  const time = new Date(call.notifiedAt);
  // Whole minutes: the field has no seconds.
  const earliest = new Date(resultedAt);
  earliest.setSeconds(0, 0);
  if (
    Number.isNaN(time.getTime()) ||
    time.getTime() > now.getTime() ||
    time.getTime() < earliest.getTime()
  ) {
    issues.push({ field: "notifiedAt", message: "lab.rule.notifiedAt" });
  }
  if (call.isReadBack !== true) {
    issues.push({ field: "isReadBack", message: "lab.rule.readBack" });
  }
  return issues;
}
