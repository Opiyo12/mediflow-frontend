import { createContext } from "react";
import type { Language } from "./languages";
import type { TranslationKey } from "./translations/en";

/** Values for the {placeholders} in a text, e.g. { name: "Grace", count: 3 }. */
export type TranslationValues = Record<string, string | number>;

export interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /**
   * Gives the text for a key in the chosen language, e.g. t("nav.dashboard").
   * Fills in {placeholders}: t("user.lockTitle", { name: "Grace" }).
   */
  t: (key: TranslationKey, values?: TranslationValues) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);
