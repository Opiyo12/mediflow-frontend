import { ShieldAlert } from "lucide-react";
import { useTranslation } from "@/i18n";
import type { InfectionRisk } from "../types";

/**
 * The infection alert (BR-INF-02), on the department boards and the patient
 * banner: the patient waits apart, masked. The signs are in the tooltip.
 */
export function InfectionChip({
  infectionRisk,
}: {
  infectionRisk: InfectionRisk | null;
}) {
  const { t } = useTranslation();
  if (!infectionRisk) return null;
  const signs = infectionRisk.signs
    .map((sign) => t(`infection.sign.${sign}`))
    .join(", ");
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-danger/30 bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger"
      title={signs}
      data-infection-alert
    >
      <ShieldAlert className="size-3.5" aria-hidden="true" />
      {t("infection.chip")}
      <span className="sr-only">: {signs}</span>
    </span>
  );
}
