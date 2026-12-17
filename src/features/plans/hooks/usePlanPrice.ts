import { useTranslation } from "@/i18n";
import { formatPrice } from "../planRules";
import type { Plan } from "../types";

/**
 * Gives a function that writes a plan's price in the current language:
 * "$49 / month", or "Free · 30 days" for the trial.
 */
export function usePlanPrice() {
  const { t, language } = useTranslation();

  return (plan: Plan) =>
    plan.key === "trial"
      ? `${t("plan.free")} · ${t("plan.days", { count: plan.trialDays })}`
      : t("plan.priceMonthly", {
          price: formatPrice(plan.monthlyPrice, language),
        });
}
