import { useTranslation } from "@/i18n";

/** "8 min", "1 h 05 min" */
export function useWaitText() {
  const { t } = useTranslation();
  return (minutes: number) =>
    minutes < 60
      ? t("emergency.wait.minutes", { minutes })
      : t("emergency.wait.hours", {
          hours: Math.floor(minutes / 60),
          minutes: String(minutes % 60).padStart(2, "0"),
        });
}
