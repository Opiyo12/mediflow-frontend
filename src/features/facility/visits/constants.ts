import type { Acuity } from "./types";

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
