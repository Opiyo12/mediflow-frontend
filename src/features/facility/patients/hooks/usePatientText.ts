import { useTranslation } from "@/i18n";
import { formatDateIn } from "@/lib/format";
import type { Patient } from "../types";
import { getAge, getAgeInMonths } from "../utils/age";

/** Whole days since birth, for newborns. */
function getAgeInDays(dateOfBirth: string, today = new Date()): number {
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  return Math.max(
    0,
    Math.round((start.getTime() - birth.getTime()) / 86_400_000),
  );
}

/**
 * Short patient texts in the chosen language:
 *   ageFor("1990-05-14")  -> "36 years"; a baby -> "6 months"; a newborn -> "12 days";
 *                            "" (a temporary emergency record) -> "Age unknown"
 *   ageText(patient)      -> the same, with "≈" when the date of birth is estimated
 *   ageAndSex(patient)    -> "42 years · Female"
 *   birthText(patient)    -> "12 Mar 1968", or "≈ 1951 (estimated)"
 *   payerText(patient)    -> "Cash", or the insurer / company name
 * Children's ages follow paediatric practice: days under 1 month,
 * months under 2 years, then years.
 */
export function usePatientText() {
  const { t, plural, language } = useTranslation();

  function ageFor(dateOfBirth: string): string {
    if (dateOfBirth === "") return t("patients.age.unknown");
    const months = getAgeInMonths(dateOfBirth);
    if (months < 1) {
      const days = getAgeInDays(dateOfBirth);
      return t(`patients.age.days.${plural(days)}`, { count: days });
    }
    if (months < 24) {
      return t(`patients.age.months.${plural(months)}`, { count: months });
    }
    const years = getAge(dateOfBirth);
    return t(`patients.age.years.${plural(years)}`, { count: years });
  }

  function ageText(patient: Patient): string {
    if (patient.dateOfBirth === "") return ageFor("");
    const text = ageFor(patient.dateOfBirth);
    return patient.isDateOfBirthEstimated ? `≈ ${text}` : text;
  }

  function ageAndSex(patient: Patient): string {
    return `${ageText(patient)} · ${t(`patients.sex.${patient.sex}`)}`;
  }

  function birthText(patient: Patient): string {
    if (patient.dateOfBirth === "") return t("patients.birthUnknown");
    if (patient.isDateOfBirthEstimated) {
      return t("patients.birthEstimated", {
        year: patient.dateOfBirth.slice(0, 4),
      });
    }
    // Midnight local time, so the day never shifts with the time zone.
    return formatDateIn(`${patient.dateOfBirth}T00:00:00`, language);
  }

  function payerText(patient: Patient): string {
    return patient.payer.category === "cash"
      ? t("patients.payer.cash")
      : patient.payer.name;
  }

  return { ageFor, ageText, ageAndSex, birthText, payerText };
}
