/*
  A patient registered at one facility.
  Field names follow the HL7 FHIR "Patient" resource and OpenMRS where they can.
  The business rules for these fields are listed in ./registrationRules.ts.
*/

/**
 * "unknown" is only allowed on a temporary emergency record (BR-EMG-02):
 * full registration needs female or male.
 */
export type Sex = "female" | "male" | "unknown";

/**
 * confirmed -> a normal, fully registered patient
 * temporary -> created by emergency quick registration; demographics still missing
 * merged    -> a temporary record that was merged into another record (kept for history)
 */
export type IdentityStatus = "confirmed" | "temporary" | "merged";

/** Where a merged record went, and why (BR-EMG-10). */
export interface MergeDetails {
  intoPatientId: string;
  intoMrn: string;
  mergedAt: string;
  mergedBy: string;
  reason: string;
}

/** How the person is addressed, e.g. "Mrs". Optional. */
export type Title = "mr" | "mrs" | "ms" | "miss" | "dr" | "master";

export type MaritalStatus =
  "single" | "married" | "divorced" | "widowed" | "separated";

/** The identity document the patient showed. */
export type IdType =
  "nationalId" | "passport" | "birthCertificate" | "refugeeId" | "other";

/**
 * Who pays the bills (the "payer category" in billing):
 * cash = self-pay, insurance = an insurer or health scheme,
 * corporate = an employer or organisation with an agreement with the facility.
 */
export type PayerCategory = "cash" | "insurance" | "corporate";

/**
 * Allergy status must be recorded on purpose (rule BR-REG-11):
 * unknown = not asked yet, none = "No known allergies" (NKA), known = listed in `allergies`.
 * An empty list never means "no allergies".
 */
export type AllergyStatus = "unknown" | "none" | "known";

/** How the next of kin is related to the patient. */
export type Relationship =
  | "parent"
  | "guardian"
  | "spouse"
  | "child"
  | "sibling"
  | "relative"
  | "friend"
  | "other";

export interface Patient {
  id: string;
  facilityId: string;
  /** Medical Record Number: the facility's own number for the patient, e.g. "RGH-00012". Never changes. */
  mrn: string;
  identityStatus: IdentityStatus;
  /** For a temporary emergency record: "EMG-2026-0001". Kept after identification. "" otherwise. */
  temporaryAlias: string;
  /** Set when identityStatus is "merged". */
  mergedInto: MergeDetails | null;

  title: Title | "";
  firstName: string;
  middleName: string;
  /** Family name (surname). */
  lastName: string;
  sex: Sex;
  /** "YYYY-MM-DD". "" only on a temporary record whose age is unknown. */
  dateOfBirth: string;
  /** true = only the age was known; the date is worked out from it. */
  isDateOfBirthEstimated: boolean;
  maritalStatus: MaritalStatus | "";
  occupation: string;
  nationality: string;
  /** An identity document. Both parts are "" when the patient has none with them. */
  identifier: { type: IdType | ""; number: string };

  phone: string;
  /** A second number, e.g. work or a relative's phone. */
  alternativePhone: string;
  email: string;
  address: {
    /** Village, estate or street. */
    village: string;
    town: string;
    /** District, county or region. */
    district: string;
    country: string;
  };

  /** Next of kin; for a patient under 18, the parent or guardian. */
  nextOfKin: {
    name: string;
    relationship: Relationship | "";
    phone: string;
  };
  payer: {
    category: PayerCategory;
    /** The insurer or the company that pays. "" for cash. */
    name: string;
    /** The patient's member (insurance) or employee (corporate) number. */
    memberNumber: string;
  };

  allergyStatus: AllergyStatus;
  /** The known allergies, e.g. "Penicillin". Only when allergyStatus is "known". */
  allergies: string;

  registeredAt: string;
  registeredBy: string;
  /** Changes on every save. Also used to stop two people overwriting each other (BR-REG-14). */
  updatedAt: string;
  /** Who saved the record last (BR-REG-19). */
  updatedBy: string;
}

/**
 * Why a record changed (BR-REG-20):
 *   update     -> demographics corrected on the Edit page
 *   completion -> a temporary emergency record completed (BR-EMG-11)
 *   allergies  -> allergy status recorded during a consultation
 *   merge      -> a temporary record merged into this one (BR-EMG-10)
 */
export type CorrectionKind = "update" | "completion" | "allergies" | "merge";

/** One field that changed, as text, e.g. "address.district": "Gulu" -> "Lira". */
export interface FieldChange {
  field: string;
  from: string;
  to: string;
}

/** One entry of a record's correction history. Never edited or deleted. */
export interface PatientCorrection {
  id: string;
  facilityId: string;
  patientId: string;
  kind: CorrectionKind;
  changes: FieldChange[];
  /** Required when identity fields change (BR-REG-21); "" otherwise. */
  reason: string;
  changedAt: string;
  changedBy: string;
}

/**
 * What reception sends to register or update a patient.
 * Allergies are not in it: they are recorded by the nurse or clinician,
 * never at the reception desk (BR-REG-11).
 */
export type PatientInput = Omit<
  Patient,
  | "allergyStatus"
  | "allergies"
  | "id"
  | "facilityId"
  | "mrn"
  | "identityStatus"
  | "temporaryAlias"
  | "mergedInto"
  | "registeredAt"
  | "registeredBy"
  | "updatedAt"
  | "updatedBy"
>;

/** Why an existing record may be the same person (shown to the clerk). */
export type DuplicateReason = "samePhone" | "sameNameAndBirthYear";

/** An existing record that may be the same person as the one being registered. */
export interface PotentialDuplicate {
  patient: Patient;
  reasons: DuplicateReason[];
}
