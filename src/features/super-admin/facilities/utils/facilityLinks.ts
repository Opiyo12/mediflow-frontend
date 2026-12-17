import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";
import type { FacilityStatus } from "../types";

/** "/facilities/fac-riverside", or "/facilities/fac-riverside?tab=staff" */
export function getFacilityUrl(facilityId: string, tab?: string): string {
  const path = generatePath(ROUTES.facilityDetails, { facilityId });
  return tab ? `${path}?tab=${tab}` : path;
}

/** "/facilities", or "/facilities?status=pending" */
export function getFacilitiesUrl(status?: FacilityStatus): string {
  return status ? `${ROUTES.facilities}?status=${status}` : ROUTES.facilities;
}
