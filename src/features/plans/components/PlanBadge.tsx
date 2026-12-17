import { Badge } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { PLAN_TONES } from "../display";
import type { PlanKey } from "../types";

/** The plan's name as a coloured label, e.g. "Premium". */
export function PlanBadge({ plan }: { plan: PlanKey }) {
  const { t } = useTranslation();
  return <Badge tone={PLAN_TONES[plan]}>{t(`plan.${plan}.name`)}</Badge>;
}
