import { use } from "react";
import { LanguageContext } from "./LanguageContext";

/**
 * The chosen language and its texts.
 *
 *   const { t } = useTranslation();
 *   <h1>{t("nav.dashboard")}</h1>   →  "Dashboard" or "Tableau de bord"
 */
export function useTranslation() {
  const context = use(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used inside <LanguageProvider>.");
  }
  return context;
}
