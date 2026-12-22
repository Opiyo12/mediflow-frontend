import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { LanguageContext } from "./LanguageContext";
import type { PluralForm, TranslationValues } from "./LanguageContext";
import { TRANSLATIONS } from "./languages";
import type { Language } from "./languages";
import type { TranslationKey } from "./translations/en";

const STORAGE_KEY = "mediflow.language";

/** The saved language, or French if the browser is set to French, otherwise English. */
function getStartingLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "fr") {
    return saved;
  }
  return navigator.language.startsWith("fr") ? "fr" : "en";
}

/** Remembers the chosen language and gives every component its texts. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(getStartingLanguage);

  // Whenever the language changes: remember it, and tell the browser (<html lang="fr">).
  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem(STORAGE_KEY, language);
  }, [language]);

  function t(key: TranslationKey, values: TranslationValues = {}): string {
    // Replace each {placeholder} with its value, e.g. "{name}" → "Grace".
    return TRANSLATIONS[language][key].replace(/\{(\w+)\}/g, (match, name) =>
      name in values ? String(values[name]) : match,
    );
  }

  function plural(count: number): PluralForm {
    const rules = new Intl.PluralRules(language === "fr" ? "fr-FR" : "en-GB");
    return rules.select(count) === "one" ? "one" : "other";
  }

  return (
    <LanguageContext value={{ language, setLanguage, t, plural }}>
      {children}
    </LanguageContext>
  );
}
