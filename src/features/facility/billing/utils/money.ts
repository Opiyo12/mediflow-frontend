/**
 * "UGX 20,000" / "1 500 KES": whole units, in the person's language.
 * Facilities in the region bill in whole shillings or francs.
 */
export function formatMoney(
  amount: number,
  currency: string,
  language: "en" | "fr",
): string {
  try {
    return new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-UG", {
      style: "currency",
      currency,
      currencyDisplay: "code",
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(amount);
  } catch {
    // An unknown currency code: show the number and the code.
    return `${currency} ${amount.toLocaleString(language)}`;
  }
}

/** "1,500" or "1500" typed by a person -> 1500; anything else -> NaN. */
export function readAmount(text: string): number {
  const value = text.trim().replace(/[\s,]/g, "");
  return /^\d+$/.test(value) ? Number(value) : NaN;
}
