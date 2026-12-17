import { en } from "./translations/en";
import type { TranslationKey } from "./translations/en";
import { fr } from "./translations/fr";

/** The languages MediFlow can be shown in. */
export type Language = "en" | "fr";

export const LANGUAGES: { code: Language; name: string }[] = [
  { code: "en", name: "English" },
  { code: "fr", name: "Français" },
];

/** Every text, per language. */
export const TRANSLATIONS: Record<Language, Record<TranslationKey, string>> = {
  en,
  fr,
};
