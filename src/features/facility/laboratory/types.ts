/*
  Laboratory: test orders, specimens and results.

  Words used (HL7 FHIR):
    Lab order   one test asked for by a clinician for a visit (FHIR ServiceRequest).
    Specimen    the sample taken for it, with its accession (lab) number.
    Result      the values of the test's parameters (FHIR Observation), released
                as a verified report (FHIR DiagnosticReport).
*/

import type { Patient, Sex } from "@/features/facility/patients/types";

/** How fast the lab must work on it (FHIR ServiceRequest.priority). */
export type LabPriority = "stat" | "urgent" | "routine";

/** One normal range. The first range that fits the patient's sex and age is used. */
export interface ReferenceRange {
  sex?: Exclude<Sex, "unknown">;
  /** Inclusive, in whole years. */
  minAgeYears?: number;
  /** Exclusive, in whole years. */
  maxAgeYears?: number;
  low: number;
  high: number;
}

/** A value that is a number, e.g. haemoglobin 12.4 g/dL. */
export interface NumericParameter {
  kind: "numeric";
  code: string;
  unit: string;
  /** How many decimals the value may have. */
  decimals: number;
  ranges: ReferenceRange[];
  /** Below / above these the patient is in danger: a critical result. */
  criticalLow?: number;
  criticalHigh?: number;
  /** Values outside these are impossible and refused (a typing error). */
  possibleMin: number;
  possibleMax: number;
}

/** A value chosen from a list, e.g. Negative / Positive. */
export interface ChoiceParameter {
  kind: "choice";
  code: string;
  /** Choice codes, shown with t(`lab.choice.${code}`). */
  choices: string[];
  /** The choices flagged as abnormal ("A"). */
  abnormal: string[];
}

/** Free text, e.g. what the microscopist saw. */
export interface TextParameter {
  kind: "text";
  code: string;
  isOptional: true;
}

export type LabParameter = NumericParameter | ChoiceParameter | TextParameter;

/** One test the laboratory offers (the test catalogue). */
export interface LabTest {
  /** e.g. "FBC". Its name is t(`lab.test.${code}`). */
  code: string;
  /** What to collect, t(`lab.specimen.${specimen}`). */
  specimen: string;
  /** Only for one sex, e.g. a pregnancy test. */
  onlyForSex?: Exclude<Sex, "unknown">;
  parameters: LabParameter[];
}

/**
 * The flag of one value (FHIR Observation.interpretation):
 *   ""  normal, or no range for this patient
 *   L / H    below / above the normal range
 *   LL / HH  critical: below / above the danger limit
 *   A        an abnormal choice (e.g. "Positive")
 */
export type ResultFlag = "" | "L" | "H" | "LL" | "HH" | "A";

export interface ResultValue {
  parameterCode: string;
  /** As entered: "12.4", "positive", or text. "" = not done (optional only). */
  value: string;
  flag: ResultFlag;
  /** The range used, e.g. "12 – 15", so the report shows what it was judged against. */
  rangeText: string;
}

/** Why a specimen can't be used (BR-LAB-05). */
export type RejectionReason =
  | "haemolysed"
  | "clotted"
  | "insufficient"
  | "unlabelled"
  | "wrongContainer"
  | "leaked";

export interface Specimen {
  /** The lab number on the label, e.g. "RGH-L-2026-00001". Never reused. */
  accessionNumber: string;
  collectedAt: string;
  collectedBy: string;
}

export interface SpecimenRejection {
  accessionNumber: string;
  reason: RejectionReason;
  note: string;
  rejectedAt: string;
  rejectedBy: string;
}

/** The documented phone call (or talk) about a critical result (BR-LAB-08). */
export interface CriticalCall {
  /** Who was told: the clinician's full name. */
  notifiedName: string;
  method: "phone" | "in_person";
  notifiedAt: string;
  /** The clinician read the result back. Always true when saved. */
  isReadBack: boolean;
  recordedBy: string;
}

/** A released result that was corrected (BR-LAB-10). The old values are kept. */
export interface ResultCorrection {
  previousResults: ResultValue[];
  reason: string;
  correctedAt: string;
  correctedBy: string;
}

/**
 * ordered    waiting for the specimen (also after a rejection)
 * collected  specimen taken, waiting for results
 * resulted   results entered, waiting for verification (not shown to clinicians)
 * released   verified: the clinician sees it
 * cancelled  not done (the reason is kept)
 */
export type LabOrderStatus =
  "ordered" | "collected" | "resulted" | "released" | "cancelled";

export interface LabOrder {
  id: string;
  facilityId: string;
  patientId: string;
  visitId: string;
  /** The visit number, copied for the worklist and the label. */
  visitNumber: string;
  testCode: string;
  priority: LabPriority;
  /** Why the test is asked for (helps the lab). */
  clinicalNote: string;
  status: LabOrderStatus;
  orderedAt: string;
  orderedBy: string;
  specimen: Specimen | null;
  rejections: SpecimenRejection[];
  results: ResultValue[];
  resultedAt: string | null;
  resultedBy: string;
  /** The account that entered the results, to stop them verifying their own work. */
  resultedById: string;
  verifiedAt: string | null;
  verifiedBy: string;
  /** Verified by the same person who entered it (only if the facility allows it). */
  isSelfVerified: boolean;
  criticalCall: CriticalCall | null;
  corrections: ResultCorrection[];
  /** When the clinician saw the released (or corrected) result. */
  acknowledgedAt: string | null;
  acknowledgedBy: string;
  cancelledAt: string | null;
  cancelledBy: string;
  cancelReason: string;
  updatedAt: string;
}

/** An order with the patient, for the worklist and the order page. */
export interface LabOrderSummary extends LabOrder {
  /** The specimen waits for payment at the cashier (BR-BIL-03). */
  isPaymentHeld: boolean;
  patient: Patient;
}

/** What the clinician sends when ordering. One order is made per test. */
export interface LabOrderInput {
  testCodes: string[];
  priority: LabPriority;
  clinicalNote: string;
}

/** The values typed by the lab, by parameter code. */
export type ResultInput = Record<string, string>;

export interface CriticalCallInput {
  notifiedName: string;
  method: CriticalCall["method"];
  /** "YYYY-MM-DDTHH:mm" (local time), not in the future. */
  notifiedAt: string;
  isReadBack: boolean;
}
