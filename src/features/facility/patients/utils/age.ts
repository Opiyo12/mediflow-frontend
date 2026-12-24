/* Ages and dates of birth. Dates of birth are "YYYY-MM-DD" text. */

/** Full years between the date of birth and today, e.g. "1990-05-14" -> 36. */
export function getAge(dateOfBirth: string, today = new Date()): number {
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  let age = today.getFullYear() - birth.getFullYear();
  const hadBirthdayThisYear =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() >= birth.getDate());
  if (!hadBirthdayThisYear) age -= 1;
  return age;
}

/** Full months since birth, for babies: "2026-06-10" on 2026-12-24 -> 6. */
export function getAgeInMonths(
  dateOfBirth: string,
  today = new Date(),
): number {
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    (today.getMonth() - birth.getMonth());
  if (today.getDate() < birth.getDate()) months -= 1;
  return Math.max(0, months);
}

/**
 * When only the age is known: that many years and months before today.
 * 40 years, 0 months -> "1986-12-24"; 0 years, 6 months -> "2026-06-24".
 */
export function dateOfBirthFromAge(
  years: number,
  months = 0,
  today = new Date(),
): string {
  // Go to the 1st of the target month, then back to the same day
  // (or the month's last day: 31 March minus 1 month is 28/29 February).
  const date = new Date(
    today.getFullYear(),
    today.getMonth() - (years * 12 + months),
    1,
  );
  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();
  date.setDate(Math.min(today.getDate(), lastDay));
  return toDateText(date);
}

/** The date `years` ago, e.g. the oldest date of birth allowed. */
export function yearsAgoText(years: number, today = new Date()): string {
  return dateOfBirthFromAge(years, 0, today);
}

/** Today as "YYYY-MM-DD", e.g. the latest date allowed for a date of birth. */
export function getTodayText(): string {
  return toDateText(new Date());
}

/** A Date as "YYYY-MM-DD" (local time), the format of <input type="date">. */
export function toDateText(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
