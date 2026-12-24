import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";

/** "/emergency/visits/vis-1/triage" */
export function getTriageUrl(visitId: string): string {
  return generatePath(ROUTES.triage, { visitId });
}
