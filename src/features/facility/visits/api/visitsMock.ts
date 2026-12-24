import {
  checkName,
  getIssueText,
} from "@/features/facility/patients/registrationRules";
import {
  getMrnPrefix,
  getNextMrn,
} from "@/features/facility/patients/api/patientsMock";
import type { Patient } from "@/features/facility/patients/types";
import { dateOfBirthFromAge } from "@/features/facility/patients/utils/age";
import { ApiError } from "@/lib/errors";
import { recordEvent } from "@/mocks/auditLog";
import {
  requireModulePermission,
  requirePermission,
} from "@/mocks/callerWorkplace";
import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
import { englishText } from "@/mocks/serverText";
import {
  acuityRank,
  CHIEF_COMPLAINT_MAX_LENGTH,
  checkTriageInput,
  compareByPriority,
  getTriageIssueText,
  isOpen,
  suggestAcuity,
} from "../triageRules";
import type {
  ArrivalMode,
  CloseVisitInput,
  QuickRegistrationInput,
  StartVisitInput,
  TriageAssessment,
  TriageInput,
  Visit,
  VisitDetails,
  VisitOutcome,
  VisitSummary,
} from "../types";

/*
  FAKE version of the visits API (emergency visits and triage), used while
  VITE_USE_MOCK_API=true. Like the real server must, it checks every rule
  again (BR-EMG-12, see ../triageRules.ts): only the caller's facility, only
  when the Emergency module is on there, and only with the right permission.
  For privacy, the audit log records MRNs and visit numbers, never names.
*/

const ARRIVAL_MODES: ArrivalMode[] = [
  "walk_in",
  "ambulance",
  "referral",
  "police",
];
const OUTCOMES: VisitOutcome[] = [
  "discharged",
  "admitted",
  "referred",
  "left_without_being_seen",
  "died",
];
/** BR-EMG-08: these outcomes need a note (where to, or what happened). */
const OUTCOMES_NEEDING_NOTE: VisitOutcome[] = ["referred", "died"];
const MAX_ESTIMATED_AGE = 120;

/* ---------------- Helpers ---------------- */

function facilityVisits(database: MockDatabase, facilityId: string) {
  return database.visits.filter((visit) => visit.facilityId === facilityId);
}

function findOwnVisit(
  database: MockDatabase,
  facilityId: string,
  visitId: string,
): Visit {
  const visit = facilityVisits(database, facilityId).find(
    (item) => item.id === visitId,
  );
  if (!visit) throw new Error(englishText("emergency.error.visitNotFound"));
  return visit;
}

function findOwnPatient(
  database: MockDatabase,
  facilityId: string,
  patientId: string,
): Patient {
  const patient = database.patients.find(
    (item) => item.id === patientId && item.facilityId === facilityId,
  );
  if (!patient) throw new Error(englishText("patients.error.notFound"));
  return patient;
}

/** Stops a save over a visit someone else changed meanwhile. */
function assertSameVersion(visit: Visit, expectedUpdatedAt: string) {
  if (visit.updatedAt !== expectedUpdatedAt) {
    throw new ApiError(englishText("emergency.error.changedMeanwhile"), 409);
  }
}

/** "RGH-V-2026-00001": the facility's next visit number this year, never reused. */
function getNextVisitNumber(
  database: MockDatabase,
  facilityId: string,
  facilityName: string,
): string {
  const start = `${getMrnPrefix(facilityName)}-V-${new Date().getFullYear()}-`;
  const highest = facilityVisits(database, facilityId)
    .filter((visit) => visit.visitNumber.startsWith(start))
    .map((visit) => Number(visit.visitNumber.slice(start.length)))
    .reduce((max, value) => Math.max(max, value), 0);
  return `${start}${String(highest + 1).padStart(5, "0")}`;
}

/** BR-EMG-02: "EMG-2026-0001", the facility's next alias this year, never reused. */
function getNextAlias(database: MockDatabase, facilityId: string): string {
  const start = `EMG-${new Date().getFullYear()}-`;
  const highest = database.patients
    .filter(
      (patient) =>
        patient.facilityId === facilityId &&
        patient.temporaryAlias.startsWith(start),
    )
    .map((patient) => Number(patient.temporaryAlias.slice(start.length)))
    .reduce((max, value) => Math.max(max, value), 0);
  return `${start}${String(highest + 1).padStart(4, "0")}`;
}

function assertArrival(arrivalMode: ArrivalMode, reasonForVisit: string) {
  if (!ARRIVAL_MODES.includes(arrivalMode)) {
    throw new Error(englishText("emergency.error.arrivalMode"));
  }
  if (reasonForVisit.trim().length > CHIEF_COMPLAINT_MAX_LENGTH) {
    throw new Error(
      englishText("triage.rule.tooLong", { max: CHIEF_COMPLAINT_MAX_LENGTH }),
    );
  }
}

/** BR-EMG-04 */
function findOpenEmergencyVisit(
  database: MockDatabase,
  patientId: string,
): Visit | undefined {
  return database.visits.find(
    (visit) =>
      visit.patientId === patientId &&
      visit.type === "emergency" &&
      isOpen(visit),
  );
}

function latestTriageOf(
  database: MockDatabase,
  visitId: string,
): TriageAssessment | null {
  return (
    database.triageAssessments
      .filter((item) => item.visitId === visitId)
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null
  );
}

function summarise(database: MockDatabase, visit: Visit): VisitSummary {
  return {
    ...visit,
    patient: database.patients.find((item) => item.id === visit.patientId)!,
    latestTriage: latestTriageOf(database, visit.id),
  };
}

/** Creates the visit, with billing deferred (BR-EMG-05), and audits both. */
function createEmergencyVisit(
  database: MockDatabase,
  facility: { id: string; name: string },
  registeredBy: string,
  patient: Patient,
  input: StartVisitInput,
): Visit {
  const now = new Date().toISOString();
  const visit: Visit = {
    id: createId("vis"),
    facilityId: facility.id,
    patientId: patient.id,
    visitNumber: getNextVisitNumber(database, facility.id, facility.name),
    type: "emergency",
    status: "awaiting_triage",
    arrivalMode: input.arrivalMode,
    reasonForVisit: input.reasonForVisit.trim(),
    arrivedAt: now,
    registeredBy,
    acuity: null,
    triagedAt: null,
    treatmentStartedAt: null,
    treatedBy: "",
    closedAt: null,
    outcome: null,
    outcomeNote: "",
    billing: { status: "deferred", reason: "emergency" },
    updatedAt: now,
  };
  database.visits.push(visit);

  recordEvent(database, {
    category: "visit",
    action: "visit.start",
    message: `Emergency visit ${visit.visitNumber} started for ${patient.mrn}`,
    facilityId: facility.id,
  });
  recordEvent(database, {
    category: "visit",
    action: "visit.billing_deferred",
    message: `Billing deferred for ${visit.visitNumber}: emergency care comes first`,
    facilityId: facility.id,
  });
  return visit;
}

/* ---------------- API ---------------- */

/** The open emergency visits (BR-EMG-06), and how many closed today. */
async function getEmergencyBoard(): Promise<{
  visits: VisitSummary[];
  closedToday: number;
}> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility } = requireModulePermission(
    database,
    "emergency",
    "emergency.view",
  );
  const emergency = facilityVisits(database, facility.id).filter(
    (visit) => visit.type === "emergency",
  );
  const today = new Date().toDateString();
  return {
    visits: emergency
      .filter(isOpen)
      .sort(compareByPriority)
      .map((visit) => summarise(database, visit)),
    closedToday: emergency.filter(
      (visit) =>
        visit.closedAt !== null &&
        new Date(visit.closedAt).toDateString() === today,
    ).length,
  };
}

/** BR-EMG-01, 02: one click creates a temporary record and its emergency visit. */
async function quickRegister(
  input: QuickRegistrationInput,
): Promise<VisitSummary> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireModulePermission(
    database,
    "emergency",
    "emergency.create",
  );

  for (const issue of [
    checkName(input.firstName, "firstName", "patients.field.firstName", false),
    checkName(input.lastName, "lastName", "patients.field.lastName", false),
  ]) {
    if (issue) throw new Error(getIssueText(issue, englishText));
  }
  if (!["female", "male", "unknown"].includes(input.sex)) {
    throw new Error(englishText("patients.rule.sexRequired"));
  }
  const age = input.ageYears;
  if (
    age !== null &&
    (!Number.isInteger(age) || age < 0 || age > MAX_ESTIMATED_AGE)
  ) {
    throw new Error(
      englishText("patients.rule.ageYears", { max: MAX_ESTIMATED_AGE }),
    );
  }
  assertArrival(input.arrivalMode, input.reasonForVisit);

  const now = new Date().toISOString();
  const patient: Patient = {
    id: createId("pat"),
    facilityId: facility.id,
    mrn: getNextMrn(database, facility.id, facility.name),
    identityStatus: "temporary",
    temporaryAlias: getNextAlias(database, facility.id),
    mergedInto: null,
    title: "",
    firstName: input.firstName.trim(),
    middleName: "",
    lastName: input.lastName.trim(),
    sex: input.sex,
    dateOfBirth: age === null ? "" : dateOfBirthFromAge(age),
    isDateOfBirthEstimated: age !== null,
    maritalStatus: "",
    occupation: "",
    nationality: "",
    identifier: { type: "", number: "" },
    phone: "",
    alternativePhone: "",
    email: "",
    address: { village: "", town: "", district: "", country: "" },
    nextOfKin: { name: "", relationship: "", phone: "" },
    payer: { category: "cash", name: "", memberNumber: "" },
    allergyStatus: "unknown",
    allergies: "",
    registeredAt: now,
    registeredBy: account.fullName,
    updatedAt: now,
  };
  database.patients.push(patient);
  recordEvent(database, {
    category: "patient",
    action: "patient.quick_register",
    message: `Temporary record ${patient.mrn} (${patient.temporaryAlias}) created by emergency quick registration`,
    facilityId: facility.id,
  });

  const visit = createEmergencyVisit(
    database,
    facility,
    account.fullName,
    patient,
    input,
  );
  writeMockDb(database);
  return summarise(database, visit);
}

/** BR-EMG-03, 04: an emergency visit on an existing record. */
async function startEmergencyVisit(
  patientId: string,
  input: StartVisitInput,
): Promise<VisitSummary> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireModulePermission(
    database,
    "emergency",
    "emergency.create",
  );
  const patient = findOwnPatient(database, facility.id, patientId);
  if (patient.identityStatus === "merged") {
    throw new Error(
      englishText("patients.error.merged", {
        mrn: patient.mergedInto!.intoMrn,
      }),
    );
  }
  const open = findOpenEmergencyVisit(database, patient.id);
  if (open) {
    throw new Error(
      englishText("emergency.error.alreadyOpen", {
        visitNumber: open.visitNumber,
      }),
    );
  }
  assertArrival(input.arrivalMode, input.reasonForVisit);

  const visit = createEmergencyVisit(
    database,
    facility,
    account.fullName,
    patient,
    input,
  );
  writeMockDb(database);
  return summarise(database, visit);
}

/** One visit with its triage history, newest first. */
async function getVisit(visitId: string): Promise<VisitDetails> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility } = requireModulePermission(
    database,
    "emergency",
    "emergency.view",
  );
  const visit = findOwnVisit(database, facility.id, visitId);
  return {
    ...summarise(database, visit),
    triageHistory: database.triageAssessments
      .filter((item) => item.visitId === visit.id)
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
  };
}

/** BR-TRI-01 to 07: records a triage assessment; the server works out TEWS itself. */
async function recordTriage(
  visitId: string,
  input: TriageInput,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  await fakeNetworkDelay(500);
  const database = readMockDb();
  const { facility, account } = requireModulePermission(
    database,
    "emergency",
    "emergency.edit",
  );
  const visit = findOwnVisit(database, facility.id, visitId);
  if (!isOpen(visit)) throw new Error(englishText("emergency.error.closed"));
  assertSameVersion(visit, expectedUpdatedAt);

  const issues = checkTriageInput(input);
  if (issues.length > 0) {
    throw new Error(getTriageIssueText(issues[0], englishText));
  }
  // Never trust a score sent by the browser: work it out again.
  const suggestion = suggestAcuity(input);
  const now = new Date().toISOString();
  const assessment: TriageAssessment = {
    ...input,
    chiefComplaint: input.chiefComplaint.trim(),
    overrideReason: input.overrideReason.trim(),
    id: createId("tri"),
    visitId: visit.id,
    facilityId: facility.id,
    tews: suggestion.tews,
    suggestedAcuity: suggestion.suggestedAcuity,
    recordedAt: now,
    recordedBy: account.fullName,
  };
  database.triageAssessments.push(assessment);

  const isRetriage = visit.acuity !== null;
  Object.assign(visit, {
    acuity: input.acuity,
    triagedAt: now,
    status: visit.status === "awaiting_triage" ? "waiting" : visit.status,
    updatedAt: now,
  });

  const isBelow =
    acuityRank(input.acuity) > acuityRank(suggestion.suggestedAcuity);
  recordEvent(database, {
    category: "visit",
    action: isBelow ? "visit.triage_override" : "visit.triage",
    severity: isBelow ? "warning" : "info",
    message: isBelow
      ? `${visit.visitNumber} triaged ${input.acuity.toUpperCase()}, below the suggested ${suggestion.suggestedAcuity.toUpperCase()} (reason recorded)`
      : `${visit.visitNumber} ${isRetriage ? "re-triaged" : "triaged"}: ${input.acuity.toUpperCase()}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return summarise(database, visit);
}

/** BR-EMG-09 */
async function startTreatment(
  visitId: string,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireModulePermission(
    database,
    "emergency",
    "emergency.edit",
  );
  const visit = findOwnVisit(database, facility.id, visitId);
  if (!isOpen(visit)) throw new Error(englishText("emergency.error.closed"));
  if (visit.status === "in_treatment") {
    throw new Error(
      englishText("emergency.error.alreadyInTreatment", {
        name: visit.treatedBy,
      }),
    );
  }
  assertSameVersion(visit, expectedUpdatedAt);

  const now = new Date().toISOString();
  Object.assign(visit, {
    status: "in_treatment",
    treatmentStartedAt: now,
    treatedBy: account.fullName,
    updatedAt: now,
  });
  recordEvent(database, {
    category: "visit",
    action: "visit.start_treatment",
    message: `Treatment started for ${visit.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return summarise(database, visit);
}

/** BR-EMG-08 */
async function closeVisit(
  visitId: string,
  input: CloseVisitInput,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility } = requireModulePermission(
    database,
    "emergency",
    "emergency.edit",
  );
  const visit = findOwnVisit(database, facility.id, visitId);
  if (!isOpen(visit)) throw new Error(englishText("emergency.error.closed"));
  assertSameVersion(visit, expectedUpdatedAt);

  if (!OUTCOMES.includes(input.outcome)) {
    throw new Error(englishText("emergency.error.outcomeRequired"));
  }
  if (
    input.outcome === "left_without_being_seen" &&
    visit.status === "in_treatment"
  ) {
    throw new Error(englishText("emergency.error.alreadySeen"));
  }
  if (
    OUTCOMES_NEEDING_NOTE.includes(input.outcome) &&
    input.note.trim() === ""
  ) {
    throw new Error(englishText("emergency.error.noteRequired"));
  }

  const now = new Date().toISOString();
  Object.assign(visit, {
    status: "closed",
    outcome: input.outcome,
    outcomeNote: input.note.trim(),
    closedAt: now,
    updatedAt: now,
  });
  recordEvent(database, {
    category: "visit",
    action: "visit.close",
    severity: input.outcome === "died" ? "warning" : "info",
    message: `${visit.visitNumber} closed: ${input.outcome.replaceAll("_", " ")}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return summarise(database, visit);
}

/**
 * A patient's visits, newest first, for the patient record.
 * Needs registration.view only: the history stays readable even if the
 * Emergency module is later switched off.
 */
async function listPatientVisits(patientId: string): Promise<VisitSummary[]> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");
  findOwnPatient(database, facility.id, patientId);
  return facilityVisits(database, facility.id)
    .filter((visit) => visit.patientId === patientId)
    .sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt))
    .map((visit) => summarise(database, visit));
}

export const visitsMock = {
  getEmergencyBoard,
  quickRegister,
  startEmergencyVisit,
  getVisit,
  recordTriage,
  startTreatment,
  closeVisit,
  listPatientVisits,
};
