/*
  Visits, triage and consultations, shared by Emergency and Outpatient (OPD).

  Words used (as in OpenMRS / HL7 FHIR):
    Visit      one occasion of care at the facility, from arrival to leaving
               (FHIR "Encounter" of class emergency / ambulatory).
    Encounter  one contact inside a visit: triage, consultation, ...
               Built: TriageAssessment and Consultation (below).
*/

import type { Patient } from "@/features/facility/patients/types";

/** emergency -> Emergency & casualty; outpatient -> OPD (a clinic visit). */
export type VisitType = "emergency" | "outpatient";

/** The outpatient clinics a patient can be checked in to (BR-OPD-03). */
export type OpdClinic =
  "general" | "paediatrics" | "medical" | "surgical" | "dental" | "eye";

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

/**
 * Pregnancy status for one visit (BR-PRG-02, see ../pregnancyRules.ts).
 * "unsure" is a real answer ("not tested / doesn't know"), shown as a caution.
 */
export type PregnancyStatus =
  "pregnant" | "not_pregnant" | "unsure" | "breastfeeding";

/** What is sent: "" = not asked (allowed only when not required). */
export interface PregnancyInput {
  status: PregnancyStatus | "";
  /** Weeks of pregnancy, only for "pregnant"; null = not known. */
  weeks: number | null;
}

/** Infection warning signs asked at the door (BR-INF-01, see ../infectionRules.ts). */
export type InfectionSign =
  "longCough" | "feverRash" | "diarrhoeaVomiting" | "otherContagious";

/** The infection alert on a visit (BR-INF-02): wait apart, masked, seen quickly. */
export interface InfectionRisk {
  signs: InfectionSign[];
  recordedAt: string;
  recordedBy: string;
}

/** The pregnancy status kept on the visit, with who recorded it and when. */
export interface PregnancyRecord {
  status: PregnancyStatus;
  weeks: number | null;
  recordedAt: string;
  recordedBy: string;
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
  /** BR-PRG-01, 03: asked for women aged 10-55; status "" when not asked. */
  pregnancy: PregnancyInput;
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
  /** Outpatient only: the clinic, and whether this is a follow-up. "" / false for emergency. */
  clinic: OpdClinic | "";
  isFollowUp: boolean;
  /**
   * Who pays for THIS visit (BR-OPD-04), copied from the patient's payer at
   * check-in or changed for this visit. null for emergency (billing deferred).
   */
  visitPayer: Patient["payer"] | null;
  /** Set when the patient is asked to come back, "YYYY-MM-DD". */
  followUpDate: string | null;
  /** This visit's pregnancy status (BR-PRG-02). null = not recorded. */
  pregnancy: PregnancyRecord | null;
  /** Infection alert from the door screening (BR-INF-02). null = no warning sign. */
  infectionRisk: InfectionRisk | null;
  /** Changes on every save; stops two people overwriting each other. */
  updatedAt: string;
}

/** A visit with what the board needs to show it. */
export interface VisitSummary extends Visit {
  patient: Patient;
  latestTriage: TriageAssessment | null;
  /** The consultation waits for payment at the cashier (BR-BIL-03). */
  isPaymentHeld: boolean;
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
  /** BR-INF-01: optional in Emergency. */
  infectionSigns: InfectionSign[];
}

/** Starting an emergency visit for a patient who already has a record (BR-EMG-03). */
export interface StartVisitInput {
  arrivalMode: ArrivalMode;
  reasonForVisit: string;
  /** BR-INF-01: optional in Emergency. */
  infectionSigns: InfectionSign[];
}

export interface CloseVisitInput {
  outcome: VisitOutcome;
  note: string;
}

/** A visit with its whole triage history, newest first. */
export interface VisitDetails extends VisitSummary {
  triageHistory: TriageAssessment[];
}

/** Checking a patient in to an outpatient clinic (BR-OPD-01 to 04). */
export interface CheckInInput {
  clinic: OpdClinic;
  isFollowUp: boolean;
  reasonForVisit: string;
  /** null = the patient's usual payer. */
  visitPayer: Patient["payer"] | null;
  /** BR-INF-01: the "yes" answers of the door screening. */
  infectionSigns: InfectionSign[];
}

/* ---------------- Consultation (outpatient) ---------------- */

/** A coded diagnosis (ICD-10). */
export interface Diagnosis {
  code: string;
  /** The description as listed, in English (codes are language-neutral). */
  description: string;
  isPrimary: boolean;
  certainty: "provisional" | "confirmed";
}

/** How the consultation ends the visit (BR-OPD-09). */
export type Disposition = "discharged" | "referred" | "admitted";

/** What the clinician writes. Saved as a draft until signed. */
export interface ConsultationInput {
  presentingComplaint: string;
  history: string;
  examination: string;
  diagnoses: Diagnosis[];
  plan: string;
  disposition: Disposition | "";
  /** "YYYY-MM-DD" or "" (discharged only). */
  followUpDate: string;
  /** Where to (referral) or which ward (admission). */
  dispositionNote: string;
}

/** A correction or late note added after signing (BR-OPD-10). */
export interface Addendum {
  id: string;
  text: string;
  addedAt: string;
  addedBy: string;
}

export interface Consultation extends ConsultationInput {
  id: string;
  visitId: string;
  facilityId: string;
  status: "draft" | "signed";
  startedAt: string;
  startedBy: string;
  signedAt: string | null;
  signedBy: string;
  addenda: Addendum[];
  updatedAt: string;
}
