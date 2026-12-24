import type { TriageAssessment, Visit } from "@/features/facility/visits/types";

/*
  Demo emergency visits at Riverside, timed from when the demo data is
  first loaded, so the Emergency board has patients waiting.
*/

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

const year = new Date().getFullYear();

export const SEED_VISITS: Visit[] = [
  {
    id: "vis-r1",
    facilityId: "fac-riverside",
    patientId: "pat-r4",
    visitNumber: `RGH-V-${year}-00001`,
    type: "emergency",
    status: "waiting",
    arrivalMode: "walk_in",
    reasonForVisit: "Deep cut on the left hand",
    arrivedAt: minutesAgo(35),
    registeredBy: "Peter Collins",
    acuity: "yellow",
    triagedAt: minutesAgo(28),
    treatmentStartedAt: null,
    treatedBy: "",
    closedAt: null,
    outcome: null,
    outcomeNote: "",
    billing: { status: "deferred", reason: "emergency" },
    updatedAt: minutesAgo(28),
  },
  {
    id: "vis-r2",
    facilityId: "fac-riverside",
    patientId: "pat-r7",
    visitNumber: `RGH-V-${year}-00002`,
    type: "emergency",
    status: "awaiting_triage",
    arrivalMode: "walk_in",
    reasonForVisit: "Fever and headache since yesterday",
    arrivedAt: minutesAgo(6),
    registeredBy: "Peter Collins",
    acuity: null,
    triagedAt: null,
    treatmentStartedAt: null,
    treatedBy: "",
    closedAt: null,
    outcome: null,
    outcomeNote: "",
    billing: { status: "deferred", reason: "emergency" },
    updatedAt: minutesAgo(6),
  },
];

export const SEED_TRIAGE: TriageAssessment[] = [
  {
    id: "tri-r1",
    visitId: "vis-r1",
    facilityId: "fac-riverside",
    chiefComplaint: "Laceration left palm, bleeding controlled with pressure",
    ageGroup: "adult",
    isTrauma: true,
    emergencySigns: [],
    veryUrgentSigns: [],
    vitals: {
      systolic: 128,
      diastolic: 82,
      heartRate: 104,
      respiratoryRate: 18,
      temperature: 36.8,
      spo2: 98,
      glucose: null,
      weight: 71,
      painScore: 6,
      avpu: "alert",
      mobility: "walking",
    },
    // TEWS: heart rate 104 -> 1, breathing 18 -> 1, trauma -> 1 = 3 (yellow)
    tews: 3,
    suggestedAcuity: "yellow",
    acuity: "yellow",
    overrideReason: "",
    recordedAt: minutesAgo(28),
    recordedBy: "Joy Wambui",
  },
];
