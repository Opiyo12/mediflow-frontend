import type {
  Acuity,
  AgeGroup,
  Avpu,
  EmergencySign,
  Mobility,
  TriageInput,
  VeryUrgentSign,
  Vitals,
} from "@/features/facility/visits";

/* The triage form's values, kept as typed text until they are sent. */

/** The vitals typed as numbers. */
export const NUMBER_VITALS = [
  "systolic",
  "diastolic",
  "heartRate",
  "respiratoryRate",
  "temperature",
  "spo2",
  "glucose",
  "weight",
  "painScore",
] as const;

export type NumberVital = (typeof NUMBER_VITALS)[number];

export interface TriageFormValues extends Record<NumberVital, string> {
  chiefComplaint: string;
  ageGroup: AgeGroup;
  isTrauma: "yes" | "no";
  emergencySigns: EmergencySign[];
  veryUrgentSigns: VeryUrgentSign[];
  avpu: Avpu | "";
  mobility: Mobility | "";
  acuity: Acuity | "";
  overrideReason: string;
}

export function emptyTriageForm(
  chiefComplaint: string,
  ageGroup: AgeGroup,
): TriageFormValues {
  return {
    chiefComplaint,
    ageGroup,
    isTrauma: "no",
    emergencySigns: [],
    veryUrgentSigns: [],
    systolic: "",
    diastolic: "",
    heartRate: "",
    respiratoryRate: "",
    temperature: "",
    spo2: "",
    glucose: "",
    weight: "",
    painScore: "",
    avpu: "",
    mobility: "",
    acuity: "",
    overrideReason: "",
  };
}

/**
 * "" -> not measured (null). "37,5" is read as 37.5 (French decimal comma).
 * Anything else that is not a number stays NaN, so the range check catches it.
 */
function toNumber(text: string): number | null {
  const value = text.trim().replace(",", ".");
  return value === "" ? null : Number(value);
}

export function toTriageInput(values: TriageFormValues): TriageInput {
  const vitals = Object.fromEntries(
    NUMBER_VITALS.map((field) => [field, toNumber(values[field])]),
  ) as Pick<Vitals, NumberVital>;
  return {
    chiefComplaint: values.chiefComplaint,
    ageGroup: values.ageGroup,
    isTrauma: values.isTrauma === "yes",
    emergencySigns: values.emergencySigns,
    veryUrgentSigns: values.veryUrgentSigns,
    vitals: {
      ...vitals,
      avpu: values.avpu || null,
      mobility: values.mobility || null,
    },
    // An empty choice is caught by the rules (triage.rule.acuityRequired).
    acuity: values.acuity as Acuity,
    overrideReason: values.overrideReason,
  };
}
