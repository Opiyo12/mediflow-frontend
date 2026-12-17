import { Badge } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { FACILITY_STATUS_DISPLAY } from "../constants";
import type { FacilityStatus } from "../types";

/** A coloured badge for a facility's status, in the chosen language. */
export function FacilityStatusBadge({ status }: { status: FacilityStatus }) {
  const { t } = useTranslation();
  const { tone } = FACILITY_STATUS_DISPLAY[status];
  return <Badge tone={tone}>{t(`facilityStatus.${status}`)}</Badge>;
}
