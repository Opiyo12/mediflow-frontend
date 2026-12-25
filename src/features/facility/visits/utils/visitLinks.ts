import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";
import type { Visit, VisitType } from "../types";

/** The department board a visit belongs to: "/emergency" or "/opd". */
export function getBoardUrl(type: VisitType): string {
  return type === "emergency" ? ROUTES.emergency : ROUTES.opd;
}

/** "/emergency/visits/vis-1/triage" or "/opd/visits/vis-1/triage" */
export function getTriageUrl(visit: Pick<Visit, "id" | "type">): string {
  return generatePath(
    visit.type === "emergency" ? ROUTES.emergencyTriage : ROUTES.opdTriage,
    { visitId: visit.id },
  );
}

/** "/opd/visits/vis-1/consultation" */
export function getConsultationUrl(visitId: string): string {
  return generatePath(ROUTES.consultation, { visitId });
}
