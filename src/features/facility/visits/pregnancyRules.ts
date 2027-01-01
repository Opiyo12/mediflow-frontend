import type { TranslationKey } from "@/i18n";
import type { Patient } from "@/features/facility/patients/types";
import { getAge } from "@/features/facility/patients/utils/age";
import type { PregnancyInput, PregnancyStatus } from "./types";

/*
  ================================================================
  PREGNANCY STATUS: BUSINESS RULES
  ================================================================
  Many drugs, X-rays and procedures are unsafe in pregnancy or while
  breastfeeding, so the clinical team must know, at every visit.
  As in OpenMRS, Epic and Cerner, it is a CLINICAL finding, asked in
  private by the nurse or clinician, never at the reception desk.

  BR-PRG-01  Asked for female patients aged 10 to 55, and for female
             patients whose age is unknown. Reception never asks.
  BR-PRG-02  It belongs to the VISIT (it changes; a new visit asks again).
             One of: pregnant, not pregnant, unsure / not tested,
             breastfeeding. Never blank: "unsure" is an answer, shown as
             a caution. Weeks of pregnancy are optional (1 to 44), only
             for "pregnant".
  BR-PRG-03  Triage: GREEN or YELLOW needs it (part of a complete
             assessment, like BR-TRI-05). ORANGE and RED may skip it:
             treatment comes first.
  BR-PRG-04  An outpatient consultation can't be signed without it. The
             clinician can record it during the consultation (opd.approve).
  BR-PRG-05  It is shown on the patient banner for the visit. Pharmacy
             and radiology (later) warn on "pregnant", "breastfeeding"
             and "unsure".
  BR-PRG-06  Privacy: the audit log records the visit number, never the
             answer. The server checks every rule again.
  ================================================================
*/

export const PREGNANCY_STATUSES: PregnancyStatus[] = [
  "pregnant",
  "not_pregnant",
  "unsure",
  "breastfeeding",
];

export const PREGNANCY_MIN_AGE = 10;
export const PREGNANCY_MAX_AGE = 55;
export const PREGNANCY_MAX_WEEKS = 44;

/** BR-PRG-01: must the pregnancy status be asked for this patient? */
export function needsPregnancyStatus(
  patient: Pick<Patient, "sex" | "dateOfBirth">,
): boolean {
  if (patient.sex !== "female") return false;
  if (patient.dateOfBirth === "") return true;
  const age = getAge(patient.dateOfBirth);
  return age >= PREGNANCY_MIN_AGE && age <= PREGNANCY_MAX_AGE;
}

/**
 * BR-PRG-02: checks one answer. `isRequired` = it may not be left blank
 * (BR-PRG-03 and 04). Returns the problem (a translation key) or null.
 */
export function checkPregnancy(
  input: PregnancyInput,
  isRequired: boolean,
): TranslationKey | null {
  if (input.status === "") {
    return isRequired ? "pregnancy.rule.required" : null;
  }
  if (!PREGNANCY_STATUSES.includes(input.status)) {
    return "pregnancy.rule.required";
  }
  if (input.weeks !== null) {
    if (input.status !== "pregnant") return "pregnancy.rule.weeksOnlyPregnant";
    if (
      !Number.isInteger(input.weeks) ||
      input.weeks < 1 ||
      input.weeks > PREGNANCY_MAX_WEEKS
    ) {
      return "pregnancy.rule.weeks";
    }
  }
  return null;
}

/** "pregnant" -> warn in prescribing and imaging (BR-PRG-05). */
export function isPregnancyCaution(status: PregnancyStatus): boolean {
  return status !== "not_pregnant";
}
