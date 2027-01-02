import {
  checkAllergies,
  checkName,
  checkPayer,
  diffPatient,
  getIssueText,
} from "@/features/facility/patients/registrationRules";
import {
  getMrnPrefix,
  getNextMrn,
  recordCorrection,
} from "@/features/facility/patients/api/patientsMock";
import type {
  AllergyStatus,
  Patient,
} from "@/features/facility/patients/types";
import {
  assertPaidIfRequired,
  cancelChargesFor,
  createCharge,
  isPaymentHeld,
} from "@/features/facility/billing/api/billingMock";
import { dateOfBirthFromAge } from "@/features/facility/patients/utils/age";
import { ApiError } from "@/lib/errors";
import { recordEvent } from "@/mocks/auditLog";
import {
  getCallerWorkplace,
  getUsableModules,
  requireModulePermission,
  requirePermission,
  roleCan,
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
  cancelUncollectedOrders,
  countPendingOrders,
} from "@/features/facility/laboratory/api/laboratoryMock";
import {
  acuityRank,
  CHIEF_COMPLAINT_MAX_LENGTH,
  checkTriageInput,
  compareByPriority,
  getTriageIssueText,
  isOpen,
  suggestAcuity,
} from "../triageRules";
import { toInfectionRisk } from "../infectionRules";
import { checkPregnancy, needsPregnancyStatus } from "../pregnancyRules";
import {
  ADDENDUM_MIN_LENGTH,
  checkConsultationDraft,
  checkConsultationForSigning,
  OPD_CLINICS,
} from "../opdRules";
import type {
  ArrivalMode,
  CheckInInput,
  CloseVisitInput,
  Consultation,
  ConsultationInput,
  PregnancyInput,
  PregnancyStatus,
  QuickRegistrationInput,
  StartVisitInput,
  TriageAssessment,
  TriageInput,
  Visit,
  VisitDetails,
  VisitOutcome,
  VisitSummary,
  VisitType,
} from "../types";

/*
  FAKE version of the visits API (emergency and outpatient visits, triage,
  consultations), used while VITE_USE_MOCK_API=true. Like the real server
  must, it checks every rule again (BR-EMG-12, BR-OPD-12; see ../triageRules.ts
  and ../opdRules.ts): only the caller's facility, only when the visit's module
  is on there, and only with the right permission.
  For privacy, the audit log records MRNs and visit numbers, never names or
  clinical text.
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
const PAYER_CATEGORIES: Patient["payer"]["category"][] = [
  "cash",
  "insurance",
  "corporate",
];

/** The module (and permission area) each type of visit belongs to. */
const MODULE_OF = {
  emergency: "emergency",
  outpatient: "opd",
} as const satisfies Record<VisitType, string>;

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

/** Stops a save over a visit (or consultation) someone else changed meanwhile. */
function assertSameVersion(
  item: { updatedAt: string },
  expectedUpdatedAt: string,
) {
  if (item.updatedAt !== expectedUpdatedAt) {
    throw new ApiError(englishText("emergency.error.changedMeanwhile"), 409);
  }
}

/**
 * The caller, and one of their facility's visits, after checking the visit's
 * module is usable and the role has `<module>.<action>` (emergency.edit,
 * opd.view, ...). Another facility's visit is simply "not found".
 */
function requireVisitPermission(
  database: MockDatabase,
  visitId: string,
  action: "view" | "edit" | "approve",
) {
  const { facility } = getCallerWorkplace(database);
  const visit = findOwnVisit(database, facility.id, visitId);
  const module = MODULE_OF[visit.type];
  return {
    ...requireModulePermission(database, module, `${module}.${action}`),
    visit,
  };
}

function assertOpen(visit: Visit) {
  if (!isOpen(visit)) throw new Error(englishText("emergency.error.closed"));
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

/** BR-VIS-01 (and BR-EMG-04): refuses a second open visit, of any type. */
function assertNoOpenVisit(database: MockDatabase, patientId: string) {
  const open = database.visits.find(
    (visit) => visit.patientId === patientId && isOpen(visit),
  );
  if (open) {
    throw new Error(
      englishText("emergency.error.alreadyOpen", {
        visitNumber: open.visitNumber,
      }),
    );
  }
}

function assertNotMerged(patient: Patient) {
  if (patient.identityStatus === "merged") {
    throw new Error(
      englishText("patients.error.merged", {
        mrn: patient.mergedInto!.intoMrn,
      }),
    );
  }
}

function consultationOf(
  database: MockDatabase,
  visitId: string,
): Consultation | undefined {
  return database.consultations.find((item) => item.visitId === visitId);
}

/** Keeps only the fields of a consultation, trimmed (never trust extra fields). */
function cleanConsultation(input: ConsultationInput): ConsultationInput {
  return {
    presentingComplaint: input.presentingComplaint.trim(),
    history: input.history.trim(),
    examination: input.examination.trim(),
    diagnoses: input.diagnoses.map((item) => ({
      code: item.code,
      description: item.description,
      isPrimary: item.isPrimary === true,
      certainty: item.certainty,
    })),
    plan: input.plan.trim(),
    disposition: input.disposition,
    followUpDate:
      input.disposition === "discharged" ? input.followUpDate.trim() : "",
    dispositionNote:
      input.disposition === "discharged" ? "" : input.dispositionNote.trim(),
  };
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
    // BR-BIL-03: the consultation waits for the cashier.
    isPaymentHeld:
      visit.type === "outpatient" &&
      isPaymentHeld(database, visit, { kind: "visit", id: visit.id }),
  };
}

/** BR-INF-04: a door-screening alert is audited with the visit number only. */
function auditInfectionAlert(database: MockDatabase, visit: Visit) {
  if (!visit.infectionRisk) return;
  recordEvent(database, {
    category: "visit",
    action: "visit.infection_alert",
    severity: "warning",
    message: `Infection alert on ${visit.visitNumber}: patient to wait apart`,
    facilityId: visit.facilityId,
  });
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
    clinic: "",
    isFollowUp: false,
    visitPayer: null,
    followUpDate: null,
    pregnancy: null,
    infectionRisk: toInfectionRisk(input.infectionSigns, registeredBy, now),
    updatedAt: now,
  };
  database.visits.push(visit);
  // BR-BIL-01: the emergency attendance is charged (paid later: deferred).
  createCharge(database, {
    visit,
    patient,
    itemCode: "EMERGENCY",
    source: { kind: "visit", id: visit.id },
  });

  recordEvent(database, {
    category: "visit",
    action: "visit.start",
    message: `Emergency visit ${visit.visitNumber} started for ${patient.mrn}`,
    facilityId: facility.id,
  });
  auditInfectionAlert(database, visit);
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
    updatedBy: account.fullName,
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
  assertNotMerged(patient);
  assertNoOpenVisit(database, patient.id);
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
  const { visit } = requireVisitPermission(database, visitId, "view");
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
  const { facility, account, visit } = requireVisitPermission(
    database,
    visitId,
    "edit",
  );
  assertOpen(visit);
  assertSameVersion(visit, expectedUpdatedAt);

  const patient = findOwnPatient(database, facility.id, visit.patientId);
  const needsPregnancy = needsPregnancyStatus(patient);
  const issues = checkTriageInput(input, needsPregnancy);
  if (issues.length > 0) {
    throw new Error(getTriageIssueText(issues[0], englishText));
  }
  // Never trust a score sent by the browser: work it out again.
  const suggestion = suggestAcuity(input);
  const now = new Date().toISOString();
  // BR-PRG-01: only asked for women aged 10-55; anything else is dropped.
  const pregnancy = needsPregnancy
    ? input.pregnancy
    : { status: "" as const, weeks: null };
  const assessment: TriageAssessment = {
    ...input,
    chiefComplaint: input.chiefComplaint.trim(),
    overrideReason: input.overrideReason.trim(),
    pregnancy,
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
  // BR-PRG-02: the latest answer is the visit's pregnancy status.
  if (pregnancy.status !== "") {
    visit.pregnancy = {
      status: pregnancy.status,
      weeks: pregnancy.weeks,
      recordedAt: now,
      recordedBy: account.fullName,
    };
  }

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
  const { facility, account, visit } = requireVisitPermission(
    database,
    visitId,
    "edit",
  );
  // An outpatient is seen through a consultation (BR-OPD-08).
  if (visit.type !== "emergency") {
    throw new Error(englishText("opd.error.useConsultation"));
  }
  assertOpen(visit);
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
  const { facility, account, visit } = requireVisitPermission(
    database,
    visitId,
    "edit",
  );
  assertOpen(visit);
  assertSameVersion(visit, expectedUpdatedAt);

  // BR-OPD-13: an outpatient visit ends by signing the consultation; closing
  // it here is only for a patient who left before being seen.
  if (
    visit.type === "outpatient" &&
    input.outcome !== "left_without_being_seen"
  ) {
    throw new Error(englishText("opd.error.closeBySigning"));
  }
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
  // BR-LAB-12: tests still waiting for a specimen won't be done now.
  cancelUncollectedOrders(database, visit, account.fullName);
  // BR-BIL-05: a patient who left without being seen isn't charged for it.
  if (input.outcome === "left_without_being_seen") {
    cancelChargesFor(
      database,
      { kind: "visit", id: visit.id },
      "Left without being seen",
      account.fullName,
    );
  }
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

/* ---------------- Outpatient (OPD) ---------------- */

/** The open outpatient visits in priority order (BR-OPD-06), and how many closed today. */
async function getOpdBoard(): Promise<{
  visits: VisitSummary[];
  closedToday: number;
  canTransfer: boolean;
}> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, plan } = requireModulePermission(
    database,
    "opd",
    "opd.view",
  );
  const outpatient = facilityVisits(database, facility.id).filter(
    (visit) => visit.type === "outpatient",
  );
  const today = new Date().toDateString();
  return {
    visits: outpatient
      .filter(isOpen)
      .sort(compareByPriority)
      .map((visit) => summarise(database, visit)),
    closedToday: outpatient.filter(
      (visit) =>
        visit.closedAt !== null &&
        new Date(visit.closedAt).toDateString() === today,
    ).length,
    // BR-OPD-07: transfer is offered only when Emergency is usable here.
    canTransfer: getUsableModules(database, facility.modules, plan).includes(
      "emergency",
    ),
  };
}

/** BR-VIS-01, BR-OPD-01 to 04: checks a registered patient in to a clinic. */
async function checkIn(
  patientId: string,
  input: CheckInInput,
): Promise<VisitSummary> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account } = requireModulePermission(
    database,
    "opd",
    "opd.create",
  );
  const patient = findOwnPatient(database, facility.id, patientId);
  assertNotMerged(patient);
  if (patient.identityStatus !== "confirmed") {
    throw new Error(englishText("opd.error.temporaryRecord"));
  }
  if (!OPD_CLINICS.includes(input.clinic)) {
    throw new Error(englishText("opd.error.clinicRequired"));
  }
  if (typeof input.isFollowUp !== "boolean") {
    throw new Error(englishText("opd.error.followUpRequired"));
  }
  if (input.reasonForVisit.trim().length > CHIEF_COMPLAINT_MAX_LENGTH) {
    throw new Error(
      englishText("triage.rule.tooLong", { max: CHIEF_COMPLAINT_MAX_LENGTH }),
    );
  }
  // BR-OPD-04: a copy, so a later change to the patient's payer doesn't change this visit.
  const payer = input.visitPayer ?? patient.payer;
  if (!PAYER_CATEGORIES.includes(payer.category)) {
    throw new Error(englishText("opd.error.payer"));
  }
  const payerIssue = checkPayer(payer)[0];
  if (payerIssue) throw new Error(getIssueText(payerIssue, englishText));
  assertNoOpenVisit(database, patient.id);

  const now = new Date().toISOString();
  const visit: Visit = {
    id: createId("vis"),
    facilityId: facility.id,
    patientId: patient.id,
    visitNumber: getNextVisitNumber(database, facility.id, facility.name),
    type: "outpatient",
    status: "awaiting_triage",
    arrivalMode: "walk_in",
    reasonForVisit: input.reasonForVisit.trim(),
    arrivedAt: now,
    registeredBy: account.fullName,
    acuity: null,
    triagedAt: null,
    treatmentStartedAt: null,
    treatedBy: "",
    closedAt: null,
    outcome: null,
    outcomeNote: "",
    billing: { status: "standard", reason: "" },
    clinic: input.clinic,
    isFollowUp: input.isFollowUp,
    visitPayer: {
      category: payer.category,
      name: payer.category === "cash" ? "" : payer.name.trim(),
      memberNumber:
        payer.category === "insurance" ? payer.memberNumber.trim() : "",
    },
    followUpDate: null,
    pregnancy: null,
    infectionRisk: toInfectionRisk(input.infectionSigns, account.fullName, now),
    updatedAt: now,
  };
  database.visits.push(visit);
  // BR-BIL-01: the consultation is charged at check-in.
  createCharge(database, {
    visit,
    patient,
    itemCode: visit.isFollowUp ? "CONSULT_FOLLOWUP" : "CONSULT_NEW",
    source: { kind: "visit", id: visit.id },
  });
  recordEvent(database, {
    category: "visit",
    action: "visit.check_in",
    message: `Outpatient visit ${visit.visitNumber} checked in for ${patient.mrn} (${visit.clinic} clinic${visit.isFollowUp ? ", follow-up" : ""})`,
    facilityId: facility.id,
  });
  auditInfectionAlert(database, visit);
  writeMockDb(database);
  return summarise(database, visit);
}

/**
 * BR-OPD-07: an outpatient who needs emergency care moves to Emergency. The
 * visit keeps its number and triage; billing becomes deferred.
 */
async function transferToEmergency(
  visitId: string,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, plan, visit } = requireVisitPermission(
    database,
    visitId,
    "edit",
  );
  if (visit.type !== "outpatient") {
    throw new Error(englishText("opd.error.notOutpatient"));
  }
  assertOpen(visit);
  assertSameVersion(visit, expectedUpdatedAt);
  if (
    !getUsableModules(database, facility.modules, plan).includes("emergency")
  ) {
    throw new Error(englishText("opd.error.noEmergencyModule"));
  }

  const now = new Date().toISOString();
  const wasDeferred = visit.billing.status === "deferred";
  Object.assign(visit, {
    type: "emergency",
    status: visit.acuity ? "waiting" : "awaiting_triage",
    treatmentStartedAt: null,
    treatedBy: "",
    billing: { status: "deferred", reason: "emergency" },
    updatedAt: now,
  });
  recordEvent(database, {
    category: "visit",
    action: "visit.transfer_to_emergency",
    severity: "warning",
    message: `${visit.visitNumber} transferred from outpatients to Emergency${visit.acuity ? ` (${visit.acuity.toUpperCase()})` : ""}`,
    facilityId: facility.id,
  });
  if (!wasDeferred) {
    recordEvent(database, {
      category: "visit",
      action: "visit.billing_deferred",
      message: `Billing deferred for ${visit.visitNumber}: emergency care comes first`,
      facilityId: facility.id,
    });
  }
  writeMockDb(database);
  return summarise(database, visit);
}

/** The consultation of a visit, or null. Clinical notes: clinical staff only (BR-OPD-14). */
async function getConsultation(visitId: string): Promise<Consultation | null> {
  await fakeNetworkDelay(200);
  const database = readMockDb();
  const { visit } = requireVisitPermission(database, visitId, "edit");
  return consultationOf(database, visit.id) ?? null;
}

/** BR-OPD-05, 08: a clinician starts the consultation; the visit is "in treatment". */
async function startConsultation(
  visitId: string,
  expectedUpdatedAt: string,
): Promise<Consultation> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account, visit } = requireVisitPermission(
    database,
    visitId,
    "approve",
  );
  if (visit.type !== "outpatient") {
    throw new Error(englishText("opd.error.notOutpatient"));
  }
  assertOpen(visit);
  if (visit.status === "in_treatment" || consultationOf(database, visit.id)) {
    throw new Error(
      englishText("emergency.error.alreadyInTreatment", {
        name: visit.treatedBy,
      }),
    );
  }
  assertSameVersion(visit, expectedUpdatedAt);
  // BR-BIL-03: when the facility asks for payment first.
  assertPaidIfRequired(database, visit, { kind: "visit", id: visit.id });

  const now = new Date().toISOString();
  const wasTriaged = visit.acuity !== null;
  const consultation: Consultation = {
    id: createId("con"),
    visitId: visit.id,
    facilityId: facility.id,
    status: "draft",
    // Starts from what was said at triage (or check-in); the clinician refines it.
    presentingComplaint:
      latestTriageOf(database, visit.id)?.chiefComplaint ||
      visit.reasonForVisit,
    history: "",
    examination: "",
    diagnoses: [],
    plan: "",
    disposition: "",
    followUpDate: "",
    dispositionNote: "",
    startedAt: now,
    startedBy: account.fullName,
    signedAt: null,
    signedBy: "",
    addenda: [],
    updatedAt: now,
  };
  database.consultations.push(consultation);
  Object.assign(visit, {
    status: "in_treatment",
    treatmentStartedAt: now,
    treatedBy: account.fullName,
    updatedAt: now,
  });
  recordEvent(database, {
    category: "visit",
    action: "visit.consultation_start",
    severity: wasTriaged ? "info" : "warning",
    message: wasTriaged
      ? `Consultation started for ${visit.visitNumber}`
      : `Consultation started for ${visit.visitNumber} before triage`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return consultation;
}

/** The draft consultation of an open outpatient visit, after the common checks. */
function requireDraft(
  database: MockDatabase,
  visitId: string,
  expectedUpdatedAt: string,
) {
  const workplace = requireVisitPermission(database, visitId, "approve");
  const { visit } = workplace;
  const consultation = consultationOf(database, visit.id);
  if (!consultation) throw new Error(englishText("opd.error.notStarted"));
  if (consultation.status === "signed") {
    throw new Error(englishText("opd.error.signed"));
  }
  if (visit.type !== "outpatient") {
    throw new Error(englishText("opd.error.notOutpatient"));
  }
  assertOpen(visit);
  assertSameVersion(consultation, expectedUpdatedAt);
  return { ...workplace, consultation };
}

/** BR-OPD-08: saves the draft; only lengths and codes are checked. */
async function saveConsultationDraft(
  visitId: string,
  input: ConsultationInput,
  expectedUpdatedAt: string,
): Promise<Consultation> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { consultation } = requireDraft(database, visitId, expectedUpdatedAt);
  const issue = checkConsultationDraft(input)[0];
  if (issue) throw new Error(englishText(issue.message, issue.values));

  Object.assign(consultation, cleanConsultation(input), {
    updatedAt: new Date().toISOString(),
  });
  writeMockDb(database);
  return consultation;
}

/** BR-OPD-09: signs the consultation and closes the visit. */
async function signConsultation(
  visitId: string,
  input: ConsultationInput,
  expectedUpdatedAt: string,
  confirmPendingResults = false,
): Promise<Consultation> {
  await fakeNetworkDelay(500);
  const database = readMockDb();
  const { facility, account, visit, consultation } = requireDraft(
    database,
    visitId,
    expectedUpdatedAt,
  );
  const patient = findOwnPatient(database, facility.id, visit.patientId);
  const issue = checkConsultationForSigning(
    input,
    patient.allergyStatus,
    needsPregnancyStatus(patient) && visit.pregnancy === null,
  )[0];
  if (issue) throw new Error(englishText(issue.message, issue.values));
  // BR-LAB-13: results still to come need the clinician's confirmation.
  const pending = countPendingOrders(database, visit.id);
  if (pending > 0 && !confirmPendingResults) {
    throw new Error(
      englishText("opd.error.pendingResults", { count: pending }),
    );
  }

  const clean = cleanConsultation(input);
  const now = new Date().toISOString();
  Object.assign(consultation, clean, {
    status: "signed",
    signedAt: now,
    signedBy: account.fullName,
    updatedAt: now,
  });
  Object.assign(visit, {
    status: "closed",
    outcome: clean.disposition,
    outcomeNote: clean.dispositionNote,
    followUpDate: clean.followUpDate || null,
    closedAt: now,
    updatedAt: now,
  });
  recordEvent(database, {
    category: "visit",
    action: "visit.consultation_sign",
    message: `Consultation for ${visit.visitNumber} signed; visit closed: ${clean.disposition}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return consultation;
}

/** BR-OPD-10: a signed consultation is never changed; corrections are added. */
async function addAddendum(
  visitId: string,
  text: string,
  expectedUpdatedAt: string,
): Promise<Consultation> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, account, visit } = requireVisitPermission(
    database,
    visitId,
    "approve",
  );
  const consultation = consultationOf(database, visit.id);
  if (!consultation || consultation.status !== "signed") {
    throw new Error(englishText("opd.error.notSigned"));
  }
  assertSameVersion(consultation, expectedUpdatedAt);
  if (text.trim().length < ADDENDUM_MIN_LENGTH) {
    throw new Error(
      englishText("opd.rule.addendum", { min: ADDENDUM_MIN_LENGTH }),
    );
  }
  const now = new Date().toISOString();
  consultation.addenda.push({
    id: createId("add"),
    text: text.trim(),
    addedAt: now,
    addedBy: account.fullName,
  });
  consultation.updatedAt = now;
  recordEvent(database, {
    category: "visit",
    action: "visit.consultation_addendum",
    message: `Addendum added to the consultation for ${visit.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return consultation;
}

/**
 * BR-REG-11, BR-OPD-09: clinical staff record the patient's allergy status,
 * the nurse at triage or the clinician in the consultation: anyone who can
 * edit the visit in its department (emergency.edit / opd.edit). Reception
 * can't. Returns the updated patient.
 */
async function recordAllergies(
  visitId: string,
  allergyStatus: AllergyStatus,
  allergies: string,
  expectedPatientUpdatedAt: string,
): Promise<Patient> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, account, visit } = requireVisitPermission(
    database,
    visitId,
    "edit",
  );
  assertOpen(visit);
  const patient = findOwnPatient(database, facility.id, visit.patientId);
  if (patient.updatedAt !== expectedPatientUpdatedAt) {
    throw new ApiError(englishText("patients.error.changedMeanwhile"), 409);
  }
  if (!["none", "known"].includes(allergyStatus)) {
    throw new Error(englishText("opd.rule.allergyStatus"));
  }
  const problem = checkAllergies(allergyStatus, allergies);
  if (problem) throw new Error(englishText(problem));

  const before = { ...patient };
  Object.assign(patient, {
    allergyStatus,
    allergies: allergyStatus === "known" ? allergies.trim() : "",
  });
  // BR-REG-20: kept in the record's history, with who and when.
  recordCorrection(database, patient, {
    kind: "allergies",
    changes: diffPatient(before, patient),
    by: account.fullName,
    at: new Date().toISOString(),
  });
  recordEvent(database, {
    category: "patient",
    action: "patient.allergies",
    message: `Allergy status of ${patient.mrn} recorded during ${visit.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return patient;
}

/**
 * BR-PRG-02, 04: the clinician records the visit's pregnancy status during
 * the consultation (needs opd.approve). Returns the updated visit.
 */
async function recordPregnancy(
  visitId: string,
  input: PregnancyInput,
  expectedUpdatedAt: string,
): Promise<Visit> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility, account, role, visit } = requireVisitPermission(
    database,
    visitId,
    "view",
  );
  if (!roleCan(role, "opd.approve")) {
    throw new Error("Your role doesn't allow this.");
  }
  assertOpen(visit);
  assertSameVersion(visit, expectedUpdatedAt);
  const patient = findOwnPatient(database, facility.id, visit.patientId);
  if (!needsPregnancyStatus(patient)) {
    throw new Error(englishText("pregnancy.error.notApplicable"));
  }
  const problem = checkPregnancy(input, true);
  if (problem) throw new Error(englishText(problem));

  const now = new Date().toISOString();
  visit.pregnancy = {
    status: input.status as PregnancyStatus,
    weeks: input.weeks,
    recordedAt: now,
    recordedBy: account.fullName,
  };
  visit.updatedAt = now;
  // BR-PRG-06: never the answer itself.
  recordEvent(database, {
    category: "visit",
    action: "visit.pregnancy",
    message: `Pregnancy status recorded for ${visit.visitNumber}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return visit;
}

export const visitsMock = {
  recordPregnancy,
  getEmergencyBoard,
  quickRegister,
  startEmergencyVisit,
  getVisit,
  recordTriage,
  startTreatment,
  closeVisit,
  listPatientVisits,
  getOpdBoard,
  checkIn,
  transferToEmergency,
  getConsultation,
  startConsultation,
  saveConsultationDraft,
  signConsultation,
  addAddendum,
  recordAllergies,
};
