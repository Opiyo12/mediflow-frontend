import type { TranslationKey, TranslationValues } from "@/i18n";
import { en } from "@/i18n/translations/en";

/*
  The fake server answers in English, like the real one will.
  It uses the same English texts as the screens, so a rule broken on the
  server reads exactly like the same rule in the form.
*/
export function englishText(
  key: TranslationKey,
  values: TranslationValues = {},
): string {
  return en[key].replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match,
  );
}
