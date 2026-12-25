import type { TranslationKey, TranslationValues } from "@/i18n";
import type { AllergyStatus, IdType, Patient, PatientInput } from "./types";
import { getAge, getTodayText, yearsAgoText } from "./utils/age";

/*
  ================================================================
  PATIENT REGISTRATION: BUSINESS RULES
  ================================================================
  One list, used by the form (to help the clerk) AND by the server
  (which never trusts the browser, BR-REG-18). Each rule has an ID;
  the code and the tests refer to it.

  BR-REG-01  Search before registering: the clerk looks the patient up first;
             "Register new patient" carries the search into the form.
  BR-REG-02  Required: first name, family name, sex, date of birth
             (or estimated age) and payer category.
  BR-REG-03  Names: letters (any language), spaces, - ' and . only;
             1 to 50 characters; no digits.
  BR-REG-04  Date of birth: not in the future, at most 120 years ago.
  BR-REG-05  Estimated age: years 0–120 and months 0–11. The date of birth is
             worked out from it and marked "estimated".
  BR-REG-06  Phone numbers: 9 to 15 digits; "+", spaces and "-" allowed.
  BR-REG-07  ID document: the type and the number go together. The same
             document (type + number) can't belong to two patients at one
             facility: registering or saving it is REFUSED. ("Other" is not checked.)
  BR-REG-08  A patient under 18 needs a parent or guardian: name,
             relationship and phone.
  BR-REG-09  Next of kin: when any detail is given, the name, relationship
             and phone are all needed.
  BR-REG-10  Payer: insurance needs the insurer and the member number;
             corporate needs the company (the employee number is optional).
  BR-REG-11  Allergy status is recorded on purpose: "not recorded",
             "no known allergies" (NKA), or "has allergies" with the list.
             An empty list never means "no allergies".
  BR-REG-12  Potential duplicates (same phone, or same name and birth year)
             are shown with the reason; the clerk opens the existing record
             or confirms it is a different person.
  BR-REG-13  MRN: given by the server, unique at the facility, in order,
             never reused, never changed.
  BR-REG-14  Saving changes to a record that someone else changed in the
             meantime is refused; the clerk reloads and tries again.
  BR-REG-15  Leaving the form with unsaved changes asks for confirmation.
  BR-REG-16  Only the facility's own patients are visible; viewing, registering
             and editing need registration.view / .create / .edit.
  BR-REG-17  Privacy: the audit log records the MRN, never the name; the
             card's QR code holds only the MRN link.
  BR-REG-18  The server checks every rule again.
  ================================================================
*/

export const NAME_MAX_LENGTH = 50;
export const MAX_AGE_YEARS = 120;
export const ADULT_AGE = 18;
/** BR-EMG-10: a merge must say why (e.g. "Identified by his wife with his national ID"). */
export const MERGE_REASON_MIN_LENGTH = 10;

/** The fields a rule can complain about (the same names as the form's fields). */
export type RuleField =
  | "firstName"
  | "middleName"
  | "lastName"
  | "sex"
  | "dateOfBirth"
  | "idType"
  | "idNumber"
  | "phone"
  | "alternativePhone"
  | "email"
  | "kinName"
  | "kinRelationship"
  | "kinPhone"
  | "payerName"
  | "memberNumber"
  | "allergies";

/** One broken rule: which field, and the message (a translation key). */
export interface RuleIssue {
  field: RuleField;
  message: TranslationKey;
  values?: TranslationValues;
}

/**
 * The message of a broken rule, in the chosen language.
 * A "label" value is a translation key too, e.g. "First name is required."
 */
export function getIssueText(
  issue: RuleIssue,
  translate: (key: TranslationKey, values?: TranslationValues) => string,
): string {
  const values = { ...issue.values };
  if (typeof values.label === "string") {
    values.label = translate(values.label as TranslationKey);
  }
  return translate(issue.message, values);
}

/** Letters of any language, spaces, - ' and . (e.g. "N'Diaye", "Anne-Marie", "Jr."). */
const NAME_PATTERN = /^[\p{L}][\p{L}\p{M}\s.'-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARACTERS = /^\+?[\d\s-]+$/;

/** ID documents that are unique to one person (BR-REG-07). */
export const UNIQUE_ID_TYPES: IdType[] = [
  "nationalId",
  "passport",
  "birthCertificate",
  "refugeeId",
];

/** "ab 12 345" -> "AB12345": how ID numbers are stored and compared. */
export function normaliseIdNumber(value: string): string {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

/** "  Mary   Ann " -> "Mary Ann" */
export function normaliseName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/** BR-REG-03 */
export function checkName(
  value: string,
  field: RuleField,
  label: TranslationKey,
  isRequired: boolean,
): RuleIssue | null {
  const name = normaliseName(value);
  if (name === "") {
    return isRequired
      ? { field, message: "patients.rule.required", values: { label } }
      : null;
  }
  if (name.length > NAME_MAX_LENGTH) {
    return {
      field,
      message: "patients.rule.nameTooLong",
      values: { max: NAME_MAX_LENGTH },
    };
  }
  if (!NAME_PATTERN.test(name)) {
    return { field, message: "patients.rule.nameCharacters" };
  }
  return null;
}

/** BR-REG-06: 9 to 15 digits. Empty is fine unless the phone is required. */
export function checkPhone(
  value: string,
  field: RuleField,
  isRequired: boolean,
): RuleIssue | null {
  const phone = value.trim();
  if (phone === "") {
    return isRequired
      ? { field, message: "patients.rule.phoneRequired" }
      : null;
  }
  const digits = phone.replace(/\D/g, "").length;
  if (!PHONE_CHARACTERS.test(phone) || digits < 9 || digits > 15) {
    return { field, message: "patients.rule.phoneInvalid" };
  }
  return null;
}

/** BR-REG-04 */
export function checkDateOfBirth(
  dateOfBirth: string,
  today = getTodayText(),
): RuleIssue | null {
  if (dateOfBirth === "") {
    return {
      field: "dateOfBirth",
      message: "patients.rule.dateOfBirthRequired",
    };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    return { field: "dateOfBirth", message: "patients.rule.dateInvalid" };
  }
  if (dateOfBirth > today) {
    return { field: "dateOfBirth", message: "patients.rule.dateInFuture" };
  }
  if (dateOfBirth < yearsAgoText(MAX_AGE_YEARS)) {
    return {
      field: "dateOfBirth",
      message: "patients.rule.dateTooOld",
      values: { max: MAX_AGE_YEARS },
    };
  }
  return null;
}

/** true = under 18 on the given date of birth (BR-REG-08). */
export function isMinor(dateOfBirth: string): boolean {
  return dateOfBirth !== "" && getAge(dateOfBirth) < ADULT_AGE;
}

/**
 * Every rule a patient's details must meet (BR-REG-02 to BR-REG-11).
 * The uniqueness of the ID document (BR-REG-07) needs the other records,
 * so the server checks it separately.
 */
export function checkPatientInput(input: PatientInput): RuleIssue[] {
  const issues: (RuleIssue | null)[] = [];
  const kin = input.nextOfKin;

  // BR-REG-02, 03
  issues.push(
    checkName(input.firstName, "firstName", "patients.field.firstName", true),
    checkName(
      input.middleName,
      "middleName",
      "patients.field.middleName",
      false,
    ),
    checkName(input.lastName, "lastName", "patients.field.lastName", true),
  );
  if (input.sex !== "female" && input.sex !== "male") {
    issues.push({ field: "sex", message: "patients.rule.sexRequired" });
  }

  // BR-REG-04
  issues.push(checkDateOfBirth(input.dateOfBirth));

  // BR-REG-07: type and number together
  const idNumber = normaliseIdNumber(input.identifier.number);
  if (input.identifier.type !== "" && idNumber === "") {
    issues.push(required("idNumber", "patients.field.idNumber"));
  }
  if (input.identifier.type === "" && idNumber !== "") {
    issues.push({ field: "idType", message: "patients.rule.idTypeRequired" });
  }

  // BR-REG-06
  issues.push(
    checkPhone(input.phone, "phone", false),
    checkPhone(input.alternativePhone, "alternativePhone", false),
  );
  if (input.email.trim() !== "" && !EMAIL_PATTERN.test(input.email.trim())) {
    issues.push({ field: "email", message: "patients.rule.emailInvalid" });
  }

  // BR-REG-08 and 09: next of kin, or guardian for a minor
  const minor = isMinor(input.dateOfBirth);
  const hasAnyKin =
    kin.name.trim() !== "" ||
    kin.relationship !== "" ||
    kin.phone.trim() !== "";
  if (minor || hasAnyKin) {
    const kinNameIssue = checkName(
      kin.name,
      "kinName",
      "patients.field.kinName",
      true,
    );
    // For a child with no guardian yet, say why it is needed.
    const missingGuardian = minor && normaliseName(kin.name) === "";
    issues.push(
      missingGuardian
        ? { field: "kinName", message: "patients.rule.guardianNeeded" }
        : kinNameIssue,
      kin.relationship === ""
        ? {
            field: "kinRelationship",
            message: "patients.rule.relationshipRequired",
          }
        : null,
      checkPhone(kin.phone, "kinPhone", true),
    );
  }

  issues.push(
    ...checkPayer(input.payer),
    checkAllergies(input.allergyStatus, input.allergies),
  );

  return issues.filter((issue): issue is RuleIssue => issue !== null);
}

function required(field: RuleField, label: TranslationKey): RuleIssue {
  return { field, message: "patients.rule.required", values: { label } };
}

/** BR-REG-10: insurance needs the insurer and member number; corporate the company. */
export function checkPayer(payer: Patient["payer"]): RuleIssue[] {
  const issues: RuleIssue[] = [];
  if (payer.category === "insurance") {
    if (payer.name.trim() === "") {
      issues.push(required("payerName", "patients.field.payerName.insurance"));
    }
    if (payer.memberNumber.trim() === "") {
      issues.push(required("memberNumber", "patients.field.memberNumber"));
    }
  }
  if (payer.category === "corporate" && payer.name.trim() === "") {
    issues.push(required("payerName", "patients.field.payerName.corporate"));
  }
  return issues;
}

/** BR-REG-11: "known" allergies must be listed. */
export function checkAllergies(
  status: AllergyStatus,
  allergies: string,
): RuleIssue | null {
  return status === "known" && allergies.trim() === ""
    ? { field: "allergies", message: "patients.rule.allergiesRequired" }
    : null;
}
