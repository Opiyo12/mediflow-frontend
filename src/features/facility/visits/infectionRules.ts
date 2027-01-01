import type { InfectionRisk, InfectionSign } from "./types";

/*
  ================================================================
  INFECTION SCREENING AT THE DOOR: BUSINESS RULES
  ================================================================
  TB, measles, cholera and similar spread in crowded waiting areas.
  WHO and Uganda MoH infection prevention and control (IPC) guidance:
  screen every patient on arrival, and separate anyone with warning signs
  (give a mask, wait in a separate, airy place, see them quickly).

  BR-INF-01  Reception asks a few yes/no questions at check-in (outpatient)
             and when an emergency visit starts. They are about what anyone
             can see or say, not a diagnosis:
               cough for 2 weeks or more,
               fever with a rash,
               diarrhoea or vomiting (acute, watery),
               other contagious risk (known TB, contact with an outbreak).
             Answering is quick and optional in Emergency (care comes first).
  BR-INF-02  Any "yes" puts an INFECTION ALERT on the visit: shown on the
             department boards and on the patient banner, so the patient
             waits apart, masked, and is seen without delay.
  BR-INF-03  It belongs to the visit (the next visit screens again).
  BR-INF-04  Only signs from the list are kept; each once. Who recorded
             it and when are kept. The audit log records the visit number
             only. The server checks every rule again.
  ================================================================
*/

export const INFECTION_SIGNS: InfectionSign[] = [
  "longCough",
  "feverRash",
  "diarrhoeaVomiting",
  "otherContagious",
];

/**
 * BR-INF-02, 04: the alert for a visit from the signs given, or null when
 * none. Unknown signs are dropped and each sign is kept once.
 */
export function toInfectionRisk(
  signs: readonly string[] | undefined,
  recordedBy: string,
  recordedAt: string,
): InfectionRisk | null {
  const kept = INFECTION_SIGNS.filter((sign) => signs?.includes(sign));
  return kept.length === 0 ? null : { signs: kept, recordedAt, recordedBy };
}
