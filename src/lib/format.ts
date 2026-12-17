/** Small helpers that turn data into friendly text for the UI. */

/** "2026-12-15T08:00:00Z" -> "15 Dec 2026" */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "2026-12-15T14:05:00Z" -> "15 Dec 2026, 14:05" */
export function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** The browser's name for each app language, used to format dates. */
const LOCALES = { en: "en-GB", fr: "fr-FR" } as const;

/** "2026-12-15T08:00:00Z" -> "15 Dec 2026" (English) or "15 déc. 2026" (French) */
export function formatDateIn(isoDate: string, language: "en" | "fr"): string {
  return new Date(isoDate).toLocaleDateString(LOCALES[language], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "2026-12-15T14:05:00Z" -> "15 Dec 2026, 14:05" (English) or "15 déc. 2026, 14:05" (French) */
export function formatDateTimeIn(
  isoDate: string,
  language: "en" | "fr",
): string {
  return new Date(isoDate).toLocaleString(LOCALES[language], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "2026-12" -> "Dec 2026" (English) or "déc. 2026" (French). Use `long` for "December 2026". */
export function formatMonthIn(
  month: string,
  language: "en" | "fr",
  long = false,
): string {
  // The 15th, in UTC, so no time zone can move it into another month.
  return new Date(`${month}-15T12:00:00Z`).toLocaleDateString(
    LOCALES[language],
    { month: long ? "long" : "short", year: "numeric", timeZone: "UTC" },
  );
}

/** How long ago, e.g. "3 days ago" / "il y a 3 jours", or "yesterday" / "hier". */
export function formatTimeAgo(isoDate: string, language: "en" | "fr"): string {
  const seconds = (new Date(isoDate).getTime() - Date.now()) / 1000;
  const format = new Intl.RelativeTimeFormat(LOCALES[language], {
    numeric: "auto",
  });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, unitSeconds] of units) {
    if (Math.abs(seconds) >= unitSeconds) {
      return format.format(Math.round(seconds / unitSeconds), unit);
    }
  }
  return format.format(0, "second"); // "now" / "maintenant"
}

/** "Grace Miller" -> "GM" */
export function getInitials(fullName: string): string {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0].toUpperCase())
    .join("");
}

/** "Grace Miller" -> "Grace" */
export function getFirstName(fullName: string): string {
  return fullName.split(" ")[0];
}

/** pluralize(1, "account") -> "1 account", pluralize(3, "account") -> "3 accounts" */
export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** "Good morning" / "Good afternoon" / "Good evening", based on the current time. */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
