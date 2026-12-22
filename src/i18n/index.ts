/*
  Languages (English / French).
  To add a text: add it to its area file in translations/en/ AND translations/fr/, then use t("its.key").
*/
export { LANGUAGES } from "./languages";
export type { Language } from "./languages";
export type { Translate, TranslationValues } from "./LanguageContext";
export { LanguageProvider } from "./LanguageProvider";
export type { TranslationKey } from "./translations/en";
export { useTranslation } from "./useTranslation";
