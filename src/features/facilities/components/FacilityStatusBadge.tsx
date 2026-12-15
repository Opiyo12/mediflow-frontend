import { Badge } from "@/components/ui";
import { FACILITY_STATUS_DISPLAY } from "../constants";
import type { FacilityStatus } from "../types";

export function FacilityStatusBadge({ status }: { status: FacilityStatus }) {
  const { label, tone } = FACILITY_STATUS_DISPLAY[status];
  return <Badge tone={tone}>{label}</Badge>;
}
