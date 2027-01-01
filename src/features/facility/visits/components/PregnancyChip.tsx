import { Baby, CircleHelp, ShieldCheck } from "lucide-react";
import { BannerChip } from "@/features/facility/patients";
import type { Patient } from "@/features/facility/patients";
import { useTranslation } from "@/i18n";
import { needsPregnancyStatus } from "../pregnancyRules";
import type { PregnancyRecord } from "../types";

/**
 * The visit's pregnancy status on the patient banner (BR-PRG-05):
 *   red   = pregnant or breastfeeding (check drugs and X-rays),
 *   amber = unsure, or not recorded yet,
 *   green = not pregnant.
 * Nothing for patients it doesn't apply to (BR-PRG-01).
 */
export function PregnancyChip({
  patient,
  pregnancy,
}: {
  patient: Pick<Patient, "sex" | "dateOfBirth">;
  pregnancy: PregnancyRecord | null;
}) {
  const { t } = useTranslation();
  if (!needsPregnancyStatus(patient)) return null;

  if (pregnancy === null) {
    return (
      <BannerChip tone="warning" icon={CircleHelp}>
        {t("pregnancy.chip.missing")}
      </BannerChip>
    );
  }
  if (pregnancy.status === "not_pregnant") {
    return (
      <BannerChip tone="success" icon={ShieldCheck}>
        {t("pregnancy.chip.not_pregnant")}
      </BannerChip>
    );
  }
  if (pregnancy.status === "unsure") {
    return (
      <BannerChip tone="warning" icon={CircleHelp}>
        {t("pregnancy.chip.unsure")}
      </BannerChip>
    );
  }
  return (
    <BannerChip tone="danger" icon={Baby}>
      {pregnancy.status === "pregnant" && pregnancy.weeks !== null
        ? t("pregnancy.chip.pregnantWeeks", { weeks: pregnancy.weeks })
        : t(`pregnancy.chip.${pregnancy.status}`)}
    </BannerChip>
  );
}
