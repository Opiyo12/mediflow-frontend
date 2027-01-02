/* Visits, triage and consultations: shared by Emergency and Outpatient (OPD). */
export { visitsApi } from "./api/visitsApi";
export { AcuityBadge } from "./components/AcuityBadge";
export { AllergyCheck } from "./components/AllergyCheck";
export { InfectionChip } from "./components/InfectionChip";
export { InfectionScreening } from "./components/InfectionScreening";
export * from "./infectionRules";
export { PregnancyChip } from "./components/PregnancyChip";
export { PregnancyFields } from "./components/PregnancyFields";
export * from "./pregnancyRules";
export { VisitRow } from "./components/VisitRow";
export { useWaitText } from "./hooks/useWaitText";
export * from "./constants";
export * from "./icd10";
export * from "./opdRules";
export { TriagePage } from "./pages/TriagePage";
export * from "./triageRules";
export type * from "./types";
export * from "./utils/visitLinks";
