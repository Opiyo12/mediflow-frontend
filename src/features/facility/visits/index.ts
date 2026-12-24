/* Visits and triage: shared by Emergency now, and Outpatient (OPD) later. */
export { visitsApi } from "./api/visitsApi";
export { AcuityBadge } from "./components/AcuityBadge";
export { ACUITY_BARS, ACUITY_COLOURS } from "./constants";
export * from "./triageRules";
export type * from "./types";
