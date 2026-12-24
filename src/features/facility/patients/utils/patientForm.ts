import type { Translate } from "@/i18n";
import {
  checkPatientInput,
  getIssueText,
  MAX_AGE_YEARS,
  normaliseIdNumber,
  normaliseName,
} from "../registrationRules";
import type {
  AllergyStatus,
  IdType,
  MaritalStatus,
  Patient,
  PatientInput,
  PayerCategory,
  Relationship,
  Sex,
  Title,
} from "../types";
import { dateOfBirthFromAge, getAge, getAgeInMonths } from "./age";

/*
  Everything about the patient form that isn't UI: its fields, its sections,
  its starting values, and turning it into a PatientInput and back.
  The checks themselves are the shared business rules (../registrationRules.ts).
  Used by "Register patient" and "Edit demographics".
*/

/** The form's fields. All text, like the inputs, so the form stays simple. */
export interface PatientFormValues {
  title: Title | "";
  firstName: string;
  middleName: string;
  lastName: string;
  sex: Sex | "";
  /** "date" = the date of birth is known; "age" = only the age is known. */
  birthMode: "date" | "age";
  dateOfBirth: string;
  ageYears: string;
  /** For babies and toddlers: 0–11 months on top of the years. */
  ageMonths: string;
  maritalStatus: MaritalStatus | "";
  idType: IdType | "";
  idNumber: string;
  nationality: string;
  occupation: string;
  phone: string;
  alternativePhone: string;
  email: string;
  village: string;
  town: string;
  district: string;
  country: string;
  kinName: string;
  kinRelationship: Relationship | "";
  kinPhone: string;
  payerCategory: PayerCategory;
  payerName: string;
  memberNumber: string;
  allergyStatus: AllergyStatus;
  allergies: string;
}

export type PatientFormField = keyof PatientFormValues;

export type PatientFormErrors = Partial<Record<PatientFormField, string>>;

/** The parts of the form, in order. The side panel of the form lists them. */
export type PatientFormSectionKey =
  | "identity"
  | "identification"
  | "contact"
  | "nextOfKin"
  | "payer"
  | "allergies";

/** The id of a section on the page, so the side panel can jump to it. */
export function getSectionElementId(key: PatientFormSectionKey) {
  return `patient-section-${key}`;
}

export const PATIENT_FORM_SECTIONS: {
  key: PatientFormSectionKey;
  fields: PatientFormField[];
  /** true = the patient can't be registered without it. */
  isRequired: boolean;
}[] = [
  {
    key: "identity",
    isRequired: true,
    fields: [
      "title",
      "firstName",
      "middleName",
      "lastName",
      "sex",
      "dateOfBirth",
      "ageYears",
      "ageMonths",
      "maritalStatus",
    ],
  },
  {
    key: "identification",
    isRequired: false,
    fields: ["idType", "idNumber", "nationality", "occupation"],
  },
  {
    key: "contact",
    isRequired: false,
    fields: [
      "phone",
      "alternativePhone",
      "email",
      "village",
      "town",
      "district",
      "country",
    ],
  },
  {
    key: "nextOfKin",
    isRequired: false,
    fields: ["kinName", "kinRelationship", "kinPhone"],
  },
  {
    key: "payer",
    isRequired: true,
    fields: ["payerCategory", "payerName", "memberNumber"],
  },
  {
    key: "allergies",
    isRequired: false,
    fields: ["allergyStatus", "allergies"],
  },
];

export const EMPTY_PATIENT_FORM: PatientFormValues = {
  title: "",
  firstName: "",
  middleName: "",
  lastName: "",
  sex: "",
  birthMode: "date",
  dateOfBirth: "",
  ageYears: "",
  ageMonths: "",
  maritalStatus: "",
  idType: "",
  idNumber: "",
  nationality: "",
  occupation: "",
  phone: "",
  alternativePhone: "",
  email: "",
  village: "",
  town: "",
  district: "",
  country: "",
  kinName: "",
  kinRelationship: "",
  kinPhone: "",
  payerCategory: "cash",
  payerName: "",
  memberNumber: "",
  allergyStatus: "unknown",
  allergies: "",
};

/**
 * What the clerk typed in the search box, put into the new form (BR-REG-01),
 * so nothing has to be typed twice:
 *   "0712 345 678"          -> phone
 *   "22814563"              -> national ID number
 *   "RGH-00012"             -> nothing (an MRN is never typed into a new record)
 *   "Joseph Kariuki Mwangi" -> first, middle and family name
 */
export function prefillFromSearch(
  values: PatientFormValues,
  search: string,
): PatientFormValues {
  const text = search.trim();
  if (text === "") return values;

  const digits = text.replace(/\D/g, "");
  const isOnlyNumbers = /^[\d\s+()-]+$/.test(text);
  if (isOnlyNumbers && digits.startsWith("0") && digits.length >= 9) {
    return { ...values, phone: text };
  }
  if (isOnlyNumbers) {
    return { ...values, idType: "nationalId", idNumber: text };
  }
  if (/\d/.test(text)) return values;

  const words = normaliseName(text)
    .split(" ")
    .map((word) => word[0].toUpperCase() + word.slice(1));
  if (words.length === 1) return { ...values, firstName: words[0] };
  return {
    ...values,
    firstName: words[0],
    middleName: words.slice(1, -1).join(" "),
    lastName: words[words.length - 1],
  };
}

/** BR-REG-05: whole numbers, years 0–120 and months 0–11, not both empty. */
function checkEstimatedAge(
  values: PatientFormValues,
  t: Translate,
): PatientFormErrors {
  const isWhole = (text: string, max: number) =>
    text.trim() === "" || (/^\d+$/.test(text.trim()) && Number(text) <= max);

  if (values.ageYears.trim() === "" && values.ageMonths.trim() === "") {
    return { ageYears: t("patients.rule.ageRequired") };
  }
  if (!isWhole(values.ageYears, MAX_AGE_YEARS)) {
    return { ageYears: t("patients.rule.ageYears", { max: MAX_AGE_YEARS }) };
  }
  if (!isWhole(values.ageMonths, 11)) {
    return { ageMonths: t("patients.rule.ageMonths") };
  }
  return {};
}

/** Every error on the form, in the chosen language. Empty = ready to save. */
export function validatePatientForm(
  values: PatientFormValues,
  t: Translate,
): PatientFormErrors {
  const isAgeMode = values.birthMode === "age";
  const errors: PatientFormErrors = isAgeMode
    ? checkEstimatedAge(values, t)
    : {};
  const ageIsValid = !errors.ageYears && !errors.ageMonths;

  for (const issue of checkPatientInput(toPatientInput(values))) {
    // In "age" mode, a date problem is shown on the age field.
    if (issue.field === "dateOfBirth" && isAgeMode) {
      if (ageIsValid) errors.ageYears ??= getIssueText(issue, t);
      continue;
    }
    errors[issue.field] ??= getIssueText(issue, t);
  }
  return errors;
}

/** The form, cleaned up and ready to send. */
export function toPatientInput(values: PatientFormValues): PatientInput {
  const hasPayer = values.payerCategory !== "cash";
  const hasAllergies = values.allergyStatus === "known";
  return {
    title: values.title,
    firstName: normaliseName(values.firstName),
    middleName: normaliseName(values.middleName),
    lastName: normaliseName(values.lastName),
    sex: values.sex as Sex,
    dateOfBirth:
      values.birthMode === "date"
        ? values.dateOfBirth
        : dateOfBirthFromAge(
            Number(values.ageYears || 0),
            Number(values.ageMonths || 0),
          ),
    isDateOfBirthEstimated: values.birthMode === "age",
    maritalStatus: values.maritalStatus,
    occupation: values.occupation.trim(),
    nationality: values.nationality.trim(),
    identifier: {
      type: values.idType,
      number: normaliseIdNumber(values.idNumber),
    },
    phone: values.phone.trim(),
    alternativePhone: values.alternativePhone.trim(),
    email: values.email.trim().toLowerCase(),
    address: {
      village: values.village.trim(),
      town: values.town.trim(),
      district: values.district.trim(),
      country: values.country.trim(),
    },
    nextOfKin: {
      name: normaliseName(values.kinName),
      relationship: values.kinRelationship,
      phone: values.kinPhone.trim(),
    },
    payer: {
      category: values.payerCategory,
      name: hasPayer ? values.payerName.trim() : "",
      memberNumber: hasPayer ? values.memberNumber.trim() : "",
    },
    allergyStatus: values.allergyStatus,
    allergies: hasAllergies ? values.allergies.trim() : "",
  };
}

/** A saved patient as form values, for "Edit demographics". */
export function toFormValues(patient: Patient): PatientFormValues {
  // A temporary emergency record may have no date of birth and an unknown sex:
  // the form then starts empty there, so the clerk must fill them in.
  const hasBirth = patient.dateOfBirth !== "";
  const years = hasBirth ? getAge(patient.dateOfBirth) : 0;
  return {
    title: patient.title,
    firstName: patient.firstName,
    middleName: patient.middleName,
    lastName: patient.lastName,
    sex: patient.sex === "unknown" ? "" : patient.sex,
    birthMode: patient.isDateOfBirthEstimated ? "age" : "date",
    dateOfBirth: patient.dateOfBirth,
    ageYears: hasBirth ? String(years) : "",
    // Months only matter for young children (under 2).
    ageMonths:
      hasBirth && years < 2
        ? String(getAgeInMonths(patient.dateOfBirth) % 12)
        : "",
    maritalStatus: patient.maritalStatus,
    idType: patient.identifier.type,
    idNumber: patient.identifier.number,
    nationality: patient.nationality,
    occupation: patient.occupation,
    phone: patient.phone,
    alternativePhone: patient.alternativePhone,
    email: patient.email,
    village: patient.address.village,
    town: patient.address.town,
    district: patient.address.district,
    country: patient.address.country,
    kinName: patient.nextOfKin.name,
    kinRelationship: patient.nextOfKin.relationship,
    kinPhone: patient.nextOfKin.phone,
    payerCategory: patient.payer.category,
    payerName: patient.payer.name,
    memberNumber: patient.payer.memberNumber,
    allergyStatus: patient.allergyStatus,
    allergies: patient.allergies,
  };
}

/** true = the form differs from where it started (BR-REG-15). */
export function hasFormChanged(
  values: PatientFormValues,
  startValues: PatientFormValues,
): boolean {
  return (Object.keys(values) as PatientFormField[]).some(
    (field) => values[field] !== startValues[field],
  );
}

/**
 * How far a section of the form is:
 * "error" = has a mistake, "done" = filled in, "empty" = untouched.
 * The side panel shows it with a red mark, a tick, or an empty circle.
 */
export function getSectionState(
  section: (typeof PATIENT_FORM_SECTIONS)[number],
  values: PatientFormValues,
  errors: PatientFormErrors,
): "error" | "done" | "empty" {
  if (section.fields.some((field) => errors[field])) return "error";
  switch (section.key) {
    case "identity": {
      const hasBirth =
        values.birthMode === "date"
          ? values.dateOfBirth
          : values.ageYears || values.ageMonths;
      return values.firstName && values.lastName && values.sex && hasBirth
        ? "done"
        : "empty";
    }
    case "payer":
      return values.payerCategory === "cash" || values.payerName
        ? "done"
        : "empty";
    case "allergies":
      return values.allergyStatus === "unknown" ? "empty" : "done";
    default:
      return section.fields.some((field) => String(values[field]).trim() !== "")
        ? "done"
        : "empty";
  }
}
