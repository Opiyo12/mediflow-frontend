import type { ArrivalMode, VisitOutcome } from "@/features/facility/visits";

/* The choices on the Emergency screens, in the order they are shown. */

export const ARRIVAL_MODES: ArrivalMode[] = [
  "walk_in",
  "ambulance",
  "referral",
  "police",
];

export const VISIT_OUTCOMES: VisitOutcome[] = [
  "discharged",
  "admitted",
  "referred",
  "left_without_being_seen",
  "died",
];
