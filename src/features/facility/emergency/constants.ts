import type {
  ArrivalMode,
  Avpu,
  EmergencySign,
  Mobility,
  VeryUrgentSign,
  VisitOutcome,
} from "@/features/facility/visits/types";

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

export const EMERGENCY_SIGNS: EmergencySign[] = [
  "obstructedAirway",
  "severeRespiratoryDistress",
  "centralCyanosis",
  "shock",
  "unresponsive",
  "convulsing",
  "hypoglycaemia",
  "severeDehydration",
];

export const VERY_URGENT_SIGNS: VeryUrgentSign[] = [
  "chestPain",
  "strokeSigns",
  "uncontrolledBleeding",
  "majorBurn",
  "poisoning",
  "pregnancyProblem",
  "threatenedLimb",
];

export const AVPU_LEVELS: Avpu[] = ["alert", "voice", "pain", "unresponsive"];
export const MOBILITY_LEVELS: Mobility[] = [
  "walking",
  "with_help",
  "stretcher",
];

/** How often the board reloads itself, so nobody works from an old list. */
export const BOARD_REFRESH_MS = 30_000;
