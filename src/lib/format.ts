/** Small helpers that turn data into friendly text for the UI. */

/** "2026-12-15T08:00:00Z" -> "15 Dec 2026" */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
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
