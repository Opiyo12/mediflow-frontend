import type { Visit } from "@/features/facility/visits";

/** BR-OPD-07: a RED or ORANGE outpatient needs emergency care, not a clinic queue. */
export function needsEmergencyCare(visit: Pick<Visit, "acuity">): boolean {
  return visit.acuity === "red" || visit.acuity === "orange";
}
