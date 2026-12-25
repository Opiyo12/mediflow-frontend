import type {
  Acuity,
  Avpu,
  EmergencySign,
  Mobility,
  VeryUrgentSign,
} from "./types";

/** The triage colours. Always shown WITH the words, never colour alone. */
export const ACUITY_COLOURS: Record<Acuity, string> = {
  red: "bg-red-600 text-white",
  orange: "bg-orange-500 text-white",
  yellow: "bg-yellow-300 text-yellow-950",
  green: "bg-green-600 text-white",
};

/** The thin bar at the start of a board row. */
export const ACUITY_BARS: Record<Acuity, string> = {
  red: "bg-red-600",
  orange: "bg-orange-500",
  yellow: "bg-yellow-400",
  green: "bg-green-600",
};

/* The choices on the triage form, in the order they are shown. */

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
