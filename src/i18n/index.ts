/*
  Languages (English / French).
  To add a text: add it to translations/en.ts AND translations/fr.ts, then use t("its.key").
*/
export { LANGUAGES } from "./languages";
export type { Language } from "./languages";
export type { TranslationValues } from "./LanguageContext";
export { LanguageProvider } from "./LanguageProvider";
export type { TranslationKey } from "./translations/en";
export { useTranslation } from "./useTranslation";
