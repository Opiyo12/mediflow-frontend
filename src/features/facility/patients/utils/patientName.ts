import type { Patient } from "../types";

type NameParts = Pick<Patient, "firstName" | "middleName" | "lastName">;

/** "Joseph Kariuki Mwangi": given names first, as people say it. */
export function getFullName(patient: NameParts): string {
  return [patient.firstName, patient.middleName, patient.lastName]
    .filter(Boolean)
    .join(" ");
}

/**
 * "MWANGI, Joseph Kariuki": family name first, in capitals.
 * Hospital systems show names this way on banners and lists,
 * so two patients with the same first name are not mixed up.
 */
export function getFormalName(patient: NameParts): string {
  const givenNames = [patient.firstName, patient.middleName]
    .filter(Boolean)
    .join(" ");
  const familyName = patient.lastName.toUpperCase();
  if (!familyName) return givenNames;
  return givenNames ? `${familyName}, ${givenNames}` : familyName;
}
