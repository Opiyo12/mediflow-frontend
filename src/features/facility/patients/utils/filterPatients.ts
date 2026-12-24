import type { Patient, PayerCategory, Sex } from "../types";
import { readScannedText } from "./patientLinks";
import { getFullName } from "./patientName";

/*
  Searching, filtering and sorting the patients list.
  Kept apart from the page so each step is easy to read and test.
*/

export type RegisteredWithin = "any" | "today" | "week" | "month";

export type PatientSort = "newest" | "oldest" | "name";

export interface PatientFilters {
  search: string;
  sex: Sex | "all";
  payer: PayerCategory | "all";
  registered: RegisteredWithin;
  sort: PatientSort;
}

export const DEFAULT_PATIENT_FILTERS: PatientFilters = {
  search: "",
  sex: "all",
  payer: "all",
  registered: "any",
  sort: "newest",
};

/** How many days back each "Registered" choice reaches. */
const DAYS_BACK: Record<Exclude<RegisteredWithin, "any">, number> = {
  today: 0,
  week: 7,
  month: 30,
};

/** Does the patient match the search text (name, number, ID or phone)? */
export function matchesSearch(patient: Patient, search: string): boolean {
  // A scanned card gives its link: search by the number in it.
  const text = readScannedText(search).trim().toLowerCase();
  if (text === "") return true;

  const words = [
    getFullName(patient),
    `${patient.lastName} ${patient.firstName}`,
    patient.mrn,
    patient.temporaryAlias,
    patient.identifier.number,
  ]
    .join(" ")
    .toLowerCase();
  if (words.includes(text)) return true;

  // Phone numbers match on their digits only: "0711204330" finds "0711 204 330".
  const textDigits = text.replace(/\D/g, "");
  return (
    textDigits.length >= 3 &&
    [patient.phone, patient.alternativePhone].some((phone) =>
      phone.replace(/\D/g, "").includes(textDigits),
    )
  );
}

/** Was the patient registered on or after the start of that day, `days` ago? */
function registeredSince(patient: Patient, days: number, now: Date): boolean {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days);
  return new Date(patient.registeredAt) >= start;
}

export function filterPatients(
  patients: Patient[],
  filters: PatientFilters,
  now = new Date(),
): Patient[] {
  const found = patients.filter(
    (patient) =>
      matchesSearch(patient, filters.search) &&
      (filters.sex === "all" || patient.sex === filters.sex) &&
      (filters.payer === "all" || patient.payer.category === filters.payer) &&
      (filters.registered === "any" ||
        registeredSince(patient, DAYS_BACK[filters.registered], now)),
  );

  return found.sort((a, b) => {
    if (filters.sort === "name") {
      return `${a.lastName} ${a.firstName}`.localeCompare(
        `${b.lastName} ${b.firstName}`,
      );
    }
    const newestFirst = b.registeredAt.localeCompare(a.registeredAt);
    return filters.sort === "newest" ? newestFirst : -newestFirst;
  });
}

/** true = the receptionist narrowed the list in some way. */
export function hasActiveFilters(filters: PatientFilters): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.sex !== "all" ||
    filters.payer !== "all" ||
    filters.registered !== "any"
  );
}
