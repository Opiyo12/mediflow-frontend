import type { TranslationKey, TranslationValues } from "@/i18n";
import type { AllergyStatus } from "@/features/facility/patients/types";
import { findIcd10 } from "./icd10";
import type { ConsultationInput, OpdClinic } from "./types";

/*
  ================================================================
  OUTPATIENT (OPD): BUSINESS RULES
  ================================================================
  Flow: check-in -> triage -> waiting for a clinician -> consultation ->
  signed (the visit closes). Triage follows BR-TRI (see triageRules.ts).

  BR-VIS-01  A patient has at most ONE open visit at the facility, emergency
             or outpatient. A new visit is refused while one is open.
  BR-OPD-01  Only a confirmed patient record can be checked in. A temporary
             emergency record is completed or merged first.
  BR-OPD-02  Check-in needs the clinic; new or follow-up is recorded.
  BR-OPD-03  The clinic is one of the facility's outpatient clinics.
  BR-OPD-04  The payer for the visit starts as the patient's usual payer and can
             be changed for this visit; a changed payer follows BR-REG-10
             (insurance: insurer and member number; corporate: company).
  BR-OPD-05  Triage is done by the nurse (opd.edit). A clinician may start the
             consultation before triage, after confirming; the board flags it.
  BR-OPD-06  The waiting list is in priority order: acuity, then arrival (BR-TRI-08).
  BR-OPD-07  A RED or ORANGE patient in OPD is flagged for emergency care and can be
             transferred to Emergency (when the module is on): the visit keeps its
             number and triage, becomes an emergency visit, and billing is deferred.
  BR-OPD-08  Only a clinician (opd.approve, "sign consultation notes") starts and
             writes the consultation. Drafts can be saved at any time.
  BR-OPD-09  Signing needs: the presenting complaint; at least one ICD-10
             diagnosis, exactly one primary, no code twice; the patient's allergy
             status recorded (never "not recorded"); for a woman aged 10-55,
             the visit's pregnancy status (BR-PRG-04); and a disposition:
               discharged (optional follow-up date, tomorrow to 1 year ahead),
               referred or admitted (a note: where to).
             Signing closes the visit.
  BR-OPD-10  A signed consultation is never changed. Corrections are added as
             addenda (at least 5 characters), each with who and when.
  BR-OPD-11  Every change checks the version (409 when someone saved first).
             The audit log records visit numbers, never clinical text.
  BR-OPD-12  The server checks every rule again, for the caller's facility only.
  BR-OPD-13  An outpatient visit ends by signing its consultation. Closing it
             without one is only for a patient who left before being seen.
  BR-OPD-14  Consultation notes are read by clinical staff only (opd.edit);
             reception sees the waiting list, not the notes.
  ================================================================
*/

export const OPD_CLINICS: OpdClinic[] = [
  "general",
  "paediatrics",
  "medical",
  "surgical",
  "dental",
  "eye",
];

export const ADDENDUM_MIN_LENGTH = 5;
export const FOLLOW_UP_MAX_DAYS = 365;
export const CONSULTATION_TEXT_MAX_LENGTH = 4000;

export type ConsultationField =
  | "presentingComplaint"
  | "history"
  | "examination"
  | "plan"
  | "diagnoses"
  | "allergyStatus"
  | "pregnancy"
  | "disposition"
  | "followUpDate"
  | "dispositionNote";

export interface ConsultationIssue {
  field: ConsultationField;
  message: TranslationKey;
  values?: TranslationValues;
}

/** "YYYY-MM-DD", `days` from today (local time). */
export function daysFromToday(days: number, today = new Date()): string {
  const date = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + days,
  );
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Rules every save meets, draft or not: lengths and valid codes. */
export function checkConsultationDraft(
  input: ConsultationInput,
): ConsultationIssue[] {
  const issues: ConsultationIssue[] = [];
  for (const field of [
    "presentingComplaint",
    "history",
    "examination",
    "plan",
  ] as const) {
    if (input[field].length > CONSULTATION_TEXT_MAX_LENGTH) {
      issues.push({
        field,
        message: "opd.rule.tooLong",
        values: { max: CONSULTATION_TEXT_MAX_LENGTH },
      });
    }
  }
  const codes = input.diagnoses.map((item) => item.code);
  if (codes.some((code) => !findIcd10(code))) {
    issues.push({ field: "diagnoses", message: "opd.rule.unknownCode" });
  } else if (new Set(codes).size !== codes.length) {
    issues.push({ field: "diagnoses", message: "opd.rule.duplicateCode" });
  }
  if (
    input.diagnoses.some(
      (item) =>
        item.certainty !== "provisional" && item.certainty !== "confirmed",
    )
  ) {
    issues.push({ field: "diagnoses", message: "opd.rule.certainty" });
  }
  return issues;
}

/** BR-OPD-09: everything needed before the consultation can be signed. */
export function checkConsultationForSigning(
  input: ConsultationInput,
  allergyStatus: AllergyStatus,
  /** BR-PRG-04: a woman aged 10-55 whose visit has no pregnancy status yet. */
  isPregnancyMissing = false,
  today = new Date(),
): ConsultationIssue[] {
  const issues = checkConsultationDraft(input);
  const has = (field: ConsultationField) =>
    issues.some((issue) => issue.field === field);

  if (input.presentingComplaint.trim() === "" && !has("presentingComplaint")) {
    issues.push({
      field: "presentingComplaint",
      message: "opd.rule.complaintRequired",
    });
  }
  if (!has("diagnoses")) {
    const primaries = input.diagnoses.filter((item) => item.isPrimary).length;
    if (input.diagnoses.length === 0) {
      issues.push({
        field: "diagnoses",
        message: "opd.rule.diagnosisRequired",
      });
    } else if (primaries !== 1) {
      issues.push({ field: "diagnoses", message: "opd.rule.onePrimary" });
    }
  }
  if (allergyStatus === "unknown") {
    issues.push({ field: "allergyStatus", message: "opd.rule.allergyStatus" });
  }
  if (isPregnancyMissing) {
    issues.push({ field: "pregnancy", message: "pregnancy.rule.required" });
  }
  if (
    input.disposition !== "discharged" &&
    input.disposition !== "referred" &&
    input.disposition !== "admitted"
  ) {
    issues.push({ field: "disposition", message: "opd.rule.disposition" });
  } else if (input.disposition === "discharged") {
    if (input.followUpDate !== "") {
      const earliest = daysFromToday(1, today);
      const latest = daysFromToday(FOLLOW_UP_MAX_DAYS, today);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(input.followUpDate) ||
        input.followUpDate < earliest ||
        input.followUpDate > latest
      ) {
        issues.push({
          field: "followUpDate",
          message: "opd.rule.followUpDate",
        });
      }
    }
  } else if (input.dispositionNote.trim() === "") {
    issues.push({
      field: "dispositionNote",
      message: "opd.rule.dispositionNote",
    });
  }
  return issues;
}
