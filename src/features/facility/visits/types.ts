/*
  Visits and triage, shared by Emergency now and Outpatient (OPD) later.

  Words used (as in OpenMRS / HL7 FHIR):
    Visit      one occasion of care at the facility, from arrival to leaving
               (FHIR "Encounter" of class emergency / ambulatory).
    Encounter  one contact inside a visit: triage, consultation, ...
               Triage is the first one built (TriageAssessment below).
*/

import type { Patient } from "@/features/facility/patients/types";

export type VisitType = "emergency";

/**
 * awaiting_triage -> arrived, not assessed yet
 * waiting         -> triaged, waiting for a clinician
 * in_treatment    -> a clinician is seeing the patient
 * closed          -> left the department (see `outcome`)
 */
export type VisitStatus =
  "awaiting_triage" | "waiting" | "in_treatment" | "closed";

/** How the visit ended (BR-EMG-08). */
export type VisitOutcome =
  "discharged" | "admitted" | "referred" | "left_without_being_seen" | "died";

export type ArrivalMode = "walk_in" | "ambulance" | "referral" | "police";

/**
 * How soon the patient must be seen, worst first (South African Triage Scale,
 * used in WHO Basic Emergency Care):
 *   red    -> resuscitation: immediately
 *   orange -> emergency: within 10 minutes
 *   yellow -> urgent: within 60 minutes
 *   green  -> standard: within 4 hours
 */
export type Acuity = "red" | "orange" | "yellow" | "green";

/** AVPU: Alert, reacts to Voice, reacts to Pain, Unresponsive. */
export type Avpu = "alert" | "voice" | "pain" | "unresponsive";

export type Mobility = "walking" | "with_help" | "stretcher";

/** TEWS (the early warning score) uses adult ranges; children are assessed by signs. */
export type AgeGroup = "adult" | "child";

/** WHO emergency signs (ABCD): any one makes the patient RED. */
export type EmergencySign =
  | "obstructedAirway"
  | "severeRespiratoryDistress"
  | "centralCyanosis"
  | "shock"
  | "unresponsive"
  | "convulsing"
  | "hypoglycaemia"
  | "severeDehydration";

/** Very urgent signs (SATS): any one makes the patient at least ORANGE. */
export type VeryUrgentSign =
  | "chestPain"
  | "strokeSigns"
  | "uncontrolledBleeding"
  | "majorBurn"
  | "poisoning"
  | "pregnancyProblem"
  | "threatenedLimb";

/** Measured vital signs. `null` = not measured. */
export interface Vitals {
  /** mmHg */
  systolic: number | null;
  diastolic: number | null;
  /** beats per minute */
  heartRate: number | null;
  /** breaths per minute */
  respiratoryRate: number | null;
  /** °C */
  temperature: number | null;
  /** % */
  spo2: number | null;
  /** mmol/L */
  glucose: number | null;
  /** kg */
  weight: number | null;
  /** 0 (none) to 10 (worst) */
  painScore: number | null;
  avpu: Avpu | null;
  mobility: Mobility | null;
}

/** What the triage nurse records. Sent to the server; it works out the rest. */
export interface TriageInput {
  chiefComplaint: string;
  ageGroup: AgeGroup;
  isTrauma: boolean;
  emergencySigns: EmergencySign[];
  veryUrgentSigns: VeryUrgentSign[];
  vitals: Vitals;
  /** The acuity the nurse chose. */
  acuity: Acuity;
  /** Needed when the chosen acuity is lower than the suggested one (BR-TRI-06). */
  overrideReason: string;
}

/** One triage assessment (an encounter). A visit can be re-triaged; all are kept. */
export interface TriageAssessment extends TriageInput {
  id: string;
  visitId: string;
  facilityId: string;
  /** null when TEWS could not be worked out (a child, or a vital missing). */
  tews: number | null;
  suggestedAcuity: Acuity;
  recordedAt: string;
  recordedBy: string;
}

/**
 * Billing for the visit (BR-EMG-05):
 *   standard -> the facility's normal payment rules apply
 *   deferred -> care first; charges are settled after stabilisation
 */
export interface VisitBilling {
  status: "standard" | "deferred";
  reason: "" | "emergency";
}

export interface Visit {
  id: string;
  facilityId: string;
  patientId: string;
  /** The facility's visit number, e.g. "RGH-V-2026-00001". Never reused. */
  visitNumber: string;
  type: VisitType;
  status: VisitStatus;
  arrivalMode: ArrivalMode;
  /** What brought the patient in, as first said at the door. Refined at triage. */
  reasonForVisit: string;
  arrivedAt: string;
  registeredBy: string;
  /** The latest triage, copied here so the board can sort quickly. */
  acuity: Acuity | null;
  triagedAt: string | null;
  treatmentStartedAt: string | null;
  treatedBy: string;
  closedAt: string | null;
  outcome: VisitOutcome | null;
  outcomeNote: string;
  billing: VisitBilling;
  /** Changes on every save; stops two people overwriting each other. */
  updatedAt: string;
}

/** A visit with what the board needs to show it. */
export interface VisitSummary extends Visit {
  patient: Patient;
  latestTriage: TriageAssessment | null;
}

/** Emergency quick registration (BR-EMG-01, 02): everything is optional. */
export interface QuickRegistrationInput {
  /** If the patient (or whoever brought them) can say it. */
  firstName: string;
  lastName: string;
  sex: Patient["sex"];
  /** Estimated age in whole years, or null when unknown. */
  ageYears: number | null;
  arrivalMode: ArrivalMode;
  reasonForVisit: string;
}

/** Starting an emergency visit for a patient who already has a record (BR-EMG-03). */
export interface StartVisitInput {
  arrivalMode: ArrivalMode;
  reasonForVisit: string;
}

export interface CloseVisitInput {
  outcome: VisitOutcome;
  note: string;
}

/** A visit with its whole triage history, newest first. */
export interface VisitDetails extends VisitSummary {
  triageHistory: TriageAssessment[];
}
