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
  /**
   * Which plural form a number takes in the chosen language: "one" or "other".
   * Use it to pick a key: t(`staff.count.${plural(n)}`, { count: n })
   * -> "1 person" / "3 people". (French says "0 personne", English "0 people".)
   */
  plural: (count: number) => PluralForm;
}

/** The plural forms MediFlow's languages need. */
export type PluralForm = "one" | "other";

/** The t() function, for helpers outside components (e.g. form checks): validateEmail(email, t). */
export type Translate = LanguageContextValue["t"];

export const LanguageContext = createContext<LanguageContextValue | null>(null);
