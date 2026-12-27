import type { LabOrder } from "@/features/facility/laboratory/types";

/*
  Demo laboratory orders at Riverside, timed from when the demo data is first
  loaded, so the laboratory worklist has work in it.
*/

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

const year = new Date().getFullYear();

/** The fields every new order starts with. */
function order(
  details: Pick<
    LabOrder,
    | "id"
    | "patientId"
    | "visitId"
    | "visitNumber"
    | "testCode"
    | "priority"
    | "clinicalNote"
    | "orderedAt"
  > &
    Partial<LabOrder>,
): LabOrder {
  return {
    facilityId: "fac-riverside",
    status: "ordered",
    orderedBy: "Daniel Brooks",
    specimen: null,
    rejections: [],
    results: [],
    resultedAt: null,
    resultedBy: "",
    resultedById: "",
    verifiedAt: null,
    verifiedBy: "",
    isSelfVerified: false,
    criticalCall: null,
    corrections: [],
    acknowledgedAt: null,
    acknowledgedBy: "",
    cancelledAt: null,
    cancelledBy: "",
    cancelReason: "",
    updatedAt: details.orderedAt,
    ...details,
  };
}

export const SEED_LAB_ORDERS: LabOrder[] = [
  // Samuel (emergency, cut hand): a STAT blood count, waiting for the specimen.
  order({
    id: "lab-r1",
    patientId: "pat-r4",
    visitId: "vis-r1",
    visitNumber: `RGH-V-${year}-00001`,
    testCode: "FBC",
    priority: "stat",
    clinicalNote: "Deep laceration, bleeding. Check haemoglobin.",
    orderedAt: minutesAgo(20),
  }),
  // Alice (emergency, fever): malaria test collected, waiting for results.
  order({
    id: "lab-r2",
    patientId: "pat-r7",
    visitId: "vis-r2",
    visitNumber: `RGH-V-${year}-00002`,
    testCode: "MRDT",
    priority: "urgent",
    clinicalNote: "Fever and headache since yesterday.",
    orderedAt: minutesAgo(5),
    status: "collected",
    specimen: {
      accessionNumber: `RGH-L-${year}-00001`,
      collectedAt: minutesAgo(3),
      collectedBy: "Ruth Achieng",
    },
    updatedAt: minutesAgo(3),
  }),
];
