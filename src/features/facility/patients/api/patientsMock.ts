import { ApiError } from "@/lib/errors";
import { recordEvent } from "@/mocks/auditLog";
import { requirePermission } from "@/mocks/callerWorkplace";
import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
import { englishText } from "@/mocks/serverText";
import {
  checkPatientInput,
  CORRECTION_REASON_MIN_LENGTH,
  diffPatient,
  getIssueText,
  MERGE_REASON_MIN_LENGTH,
  needsCorrectionReason,
  normaliseIdNumber,
  UNIQUE_ID_TYPES,
} from "../registrationRules";
import type {
  CorrectionKind,
  DuplicateReason,
  FieldChange,
  Patient,
  PatientCorrection,
  PatientInput,
  PotentialDuplicate,
} from "../types";

/*
  FAKE version of the patients API, used while VITE_USE_MOCK_API=true.
  It behaves like the real server must: it checks every business rule again
  (BR-REG-18, see ../registrationRules.ts) and never trusts the browser.
  A person only ever sees the patients of the facility they signed in to (BR-REG-16).
  For privacy, the audit log records the MRN, never the name (BR-REG-17).
*/

/* ---------------- Helpers ---------------- */

/**
 * BR-REG-19, 20: stamps who changed the record and keeps the changes in its
 * correction history. Also used by the visits API (allergies in a consultation).
 * Nothing is kept when nothing changed.
 */
export function recordCorrection(
  database: MockDatabase,
  patient: Patient,
  details: {
    kind: CorrectionKind;
    changes: FieldChange[];
    reason?: string;
    by: string;
    at: string;
  },
): void {
  patient.updatedAt = details.at;
  patient.updatedBy = details.by;
  if (details.changes.length === 0) return;
  database.patientCorrections.push({
    id: createId("cor"),
    facilityId: patient.facilityId,
    patientId: patient.id,
    kind: details.kind,
    changes: details.changes,
    reason: details.reason?.trim() ?? "",
    changedAt: details.at,
    changedBy: details.by,
  });
}

/** "Riverside General Hospital" -> "RGH": the start of every MRN. */
export function getMrnPrefix(facilityName: string): string {
  return facilityName
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 3)
    .map((word) => word[0].toUpperCase())
    .join("");
}

/**
 * BR-REG-13: the next MRN at the facility, e.g. "RGH-00013".
 * One more than the highest ever given, so a number is never reused.
 */
export function getNextMrn(
  database: MockDatabase,
  facilityId: string,
  facilityName: string,
): string {
  const highest = facilityPatients(database, facilityId)
    .map((patient) => Number(patient.mrn.split("-").pop()))
    .reduce((max, value) => Math.max(max, value), 0);
  return `${getMrnPrefix(facilityName)}-${String(highest + 1).padStart(5, "0")}`;
}

/** Only the digits, so "0700 100 200" and "0700100200" match. */
function digits(phone: string) {
  return phone.replace(/\D/g, "");
}

/** Every record of the facility, merged ones included (MRNs are never reused). */
function facilityPatients(database: MockDatabase, facilityId: string) {
  return database.patients.filter(
    (patient) => patient.facilityId === facilityId,
  );
}

/** The records in use: a merged record is only history (BR-EMG-10). */
function activePatients(database: MockDatabase, facilityId: string) {
  return facilityPatients(database, facilityId).filter(
    (patient) => patient.identityStatus !== "merged",
  );
}

function findOwnPatient(
  database: MockDatabase,
  facilityId: string,
  patientId: string,
): Patient {
  const patient = facilityPatients(database, facilityId).find(
    (item) => item.id === patientId,
  );
  if (!patient) throw new Error(englishText("patients.error.notFound"));
  return patient;
}

/**
 * BR-REG-07: another record at the facility with the same ID document.
 * "Other" documents are not unique, so they are not checked.
 */
function findRecordWithSameId(
  database: MockDatabase,
  facilityId: string,
  input: PatientInput,
  ignorePatientId = "",
): Patient | null {
  const { type, number } = input.identifier;
  if (type === "" || !UNIQUE_ID_TYPES.includes(type)) return null;
  const wanted = normaliseIdNumber(number);
  return (
    activePatients(database, facilityId).find(
      (patient) =>
        patient.id !== ignorePatientId &&
        patient.identifier.type === type &&
        normaliseIdNumber(patient.identifier.number) === wanted,
    ) ?? null
  );
}

/** A merged record can't be changed: the patient's record is now the target. */
function assertNotMerged(patient: Patient) {
  if (patient.identityStatus === "merged") {
    throw new Error(
      englishText("patients.error.merged", {
        mrn: patient.mergedInto!.intoMrn,
      }),
    );
  }
}

/** "Penicillin, aspirin" + "Aspirin, latex" -> "Penicillin, aspirin, latex" */
function combineAllergies(first: string, second: string): string {
  const seen = new Set<string>();
  return [first, second]
    .flatMap((text) => text.split(/[,;]/))
    .map((item) => item.trim())
    .filter((item) => {
      const key = item.toLowerCase();
      if (item === "" || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(", ");
}

/** BR-REG-18: refuse details that break a rule, with the first reason. */
function assertValidInput(
  database: MockDatabase,
  facilityId: string,
  input: PatientInput,
  ignorePatientId = "",
) {
  const issues = checkPatientInput(input);
  if (issues.length > 0) {
    throw new Error(getIssueText(issues[0], englishText));
  }
  const sameId = findRecordWithSameId(
    database,
    facilityId,
    input,
    ignorePatientId,
  );
  if (sameId) {
    throw new Error(englishText("patients.error.idInUse", { mrn: sameId.mrn }));
  }
}

/* ---------------- API ---------------- */

async function listPatients(): Promise<Patient[]> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");
  return activePatients(database, facility.id).sort((a, b) =>
    b.registeredAt.localeCompare(a.registeredAt),
  );
}

async function getPatient(patientId: string): Promise<Patient> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");
  return findOwnPatient(database, facility.id, patientId);
}

/** The patient with this MRN at the caller's facility (a scanned card). */
async function getPatientByMrn(mrn: string): Promise<Patient> {
  await fakeNetworkDelay(300);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");
  const patient = facilityPatients(database, facility.id).find(
    (item) => item.mrn.toUpperCase() === mrn.toUpperCase(),
  );
  if (!patient) {
    throw new Error(englishText("patients.error.mrnNotFound", { mrn }));
  }
  return patient;
}

/**
 * Before registering (BR-REG-07 and BR-REG-12):
 *   - sameIdRecord: a record with the same ID document. Registering is refused.
 *   - potentialDuplicates: records that MAY be the same person, with why.
 * `ignorePatientId`: the record being completed (BR-EMG-11), never its own duplicate.
 */
async function checkForExistingRecords(
  input: PatientInput,
  ignorePatientId = "",
): Promise<{
  sameIdRecord: Patient | null;
  potentialDuplicates: PotentialDuplicate[];
}> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");
  const name = `${input.firstName} ${input.lastName}`.toLowerCase();
  const birthYear = input.dateOfBirth.slice(0, 4);

  const potentialDuplicates = activePatients(database, facility.id)
    .filter((patient) => patient.id !== ignorePatientId)
    .map((patient): PotentialDuplicate => {
      const reasons: DuplicateReason[] = [];
      if (input.phone !== "" && digits(patient.phone) === digits(input.phone)) {
        reasons.push("samePhone");
      }
      // Same first and family name, born the same year (an estimated date
      // of birth is only right to the year).
      if (
        `${patient.firstName} ${patient.lastName}`.toLowerCase() === name &&
        patient.dateOfBirth.slice(0, 4) === birthYear
      ) {
        reasons.push("sameNameAndBirthYear");
      }
      return { patient, reasons };
    })
    .filter((match) => match.reasons.length > 0);

  return {
    sameIdRecord: findRecordWithSameId(
      database,
      facility.id,
      input,
      ignorePatientId,
    ),
    potentialDuplicates,
  };
}

async function registerPatient(input: PatientInput): Promise<Patient> {
  await fakeNetworkDelay(700);
  const database = readMockDb();
  const { facility, account } = requirePermission(
    database,
    "registration.create",
  );
  assertValidInput(database, facility.id, input);

  const now = new Date().toISOString();
  const patient: Patient = {
    ...input,
    // BR-REG-11: allergies are recorded by clinical staff, not at registration.
    allergyStatus: "unknown",
    allergies: "",
    id: createId("pat"),
    facilityId: facility.id,
    mrn: getNextMrn(database, facility.id, facility.name),
    identityStatus: "confirmed",
    temporaryAlias: "",
    mergedInto: null,
    registeredAt: now,
    registeredBy: account.fullName,
    updatedAt: now,
    updatedBy: account.fullName,
  };
  database.patients.push(patient);

  recordEvent(database, {
    category: "patient",
    action: "patient.register",
    message: `Patient ${patient.mrn} registered`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return patient;
}

/**
 * Saves new demographics. `expectedUpdatedAt` is the version the clerk opened:
 * if someone saved the record since, the save is refused (BR-REG-14).
 * `reason`: why identity fields changed (BR-REG-21).
 */
async function updatePatient(
  patientId: string,
  input: PatientInput,
  expectedUpdatedAt: string,
  reason = "",
): Promise<Patient> {
  await fakeNetworkDelay(600);
  const database = readMockDb();
  const { facility, account } = requirePermission(
    database,
    "registration.edit",
  );
  const patient = findOwnPatient(database, facility.id, patientId);
  assertNotMerged(patient);

  if (patient.updatedAt !== expectedUpdatedAt) {
    throw new ApiError(englishText("patients.error.changedMeanwhile"), 409);
  }
  assertValidInput(database, facility.id, input, patient.id);

  // BR-EMG-11: a temporary record that passes every registration rule
  // becomes a normal (confirmed) patient. Its alias is kept for history.
  const wasTemporary = patient.identityStatus === "temporary";
  const changes = diffPatient(patient, input);
  // BR-REG-21: identity corrections must say why.
  if (
    needsCorrectionReason(changes, wasTemporary) &&
    reason.trim().length < CORRECTION_REASON_MIN_LENGTH
  ) {
    throw new Error(
      englishText("patients.correction.reasonRequired", {
        min: CORRECTION_REASON_MIN_LENGTH,
      }),
    );
  }
  // BR-REG-11: a demographic edit never changes allergies, whatever is sent.
  const clinical = {
    allergyStatus: patient.allergyStatus,
    allergies: patient.allergies,
  };
  Object.assign(patient, input, clinical, { identityStatus: "confirmed" });
  recordCorrection(database, patient, {
    kind: wasTemporary ? "completion" : "update",
    changes,
    reason,
    by: account.fullName,
    at: new Date().toISOString(),
  });

  // BR-REG-22: the fields, never their values.
  const fields = changes.map((change) => change.field).join(", ");
  recordEvent(database, {
    category: "patient",
    action: wasTemporary ? "patient.identify" : "patient.update",
    message: wasTemporary
      ? `Temporary record ${patient.mrn} (${patient.temporaryAlias}) completed: now a confirmed patient`
      : `Patient ${patient.mrn}: ${changes.length === 0 ? "saved without changes" : `corrected (${fields})`}`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return patient;
}

/**
 * BR-EMG-10: merges a temporary emergency record into the patient's confirmed
 * record. Visits (with their triage) move to the target; known allergies are
 * carried over; the temporary record is kept, marked "merged".
 * `expectedUpdatedAt` is the version of the temporary record that was opened.
 */
async function mergePatient(
  sourceId: string,
  targetId: string,
  reason: string,
  expectedUpdatedAt: string,
): Promise<Patient> {
  await fakeNetworkDelay(700);
  const database = readMockDb();
  const { facility, account } = requirePermission(
    database,
    "registration.approve",
  );
  const source = findOwnPatient(database, facility.id, sourceId);
  const target = findOwnPatient(database, facility.id, targetId);

  if (source.id === target.id) {
    throw new Error(englishText("patients.merge.error.same"));
  }
  if (source.identityStatus !== "temporary") {
    throw new Error(englishText("patients.merge.error.notTemporary"));
  }
  if (target.identityStatus !== "confirmed") {
    throw new Error(englishText("patients.merge.error.targetNotConfirmed"));
  }
  if (source.updatedAt !== expectedUpdatedAt) {
    throw new ApiError(englishText("patients.error.changedMeanwhile"), 409);
  }
  if (reason.trim().length < MERGE_REASON_MIN_LENGTH) {
    throw new Error(
      englishText("patients.merge.error.reason", {
        min: MERGE_REASON_MIN_LENGTH,
      }),
    );
  }
  // BR-VIS-01 (one open visit per patient) must still hold after the merge.
  const hasOpenVisit = (patientId: string) =>
    database.visits.some(
      (visit) => visit.patientId === patientId && visit.status !== "closed",
    );
  if (hasOpenVisit(source.id) && hasOpenVisit(target.id)) {
    throw new Error(englishText("patients.merge.error.twoOpenVisits"));
  }

  const now = new Date().toISOString();
  const moved = database.visits.filter(
    (visit) => visit.patientId === source.id,
  );
  for (const visit of moved) {
    visit.patientId = target.id;
    visit.updatedAt = now;
  }
  // Their laboratory orders and results follow (BR-LAB-15).
  for (const order of database.labOrders) {
    if (order.patientId === source.id) {
      order.patientId = target.id;
      order.updatedAt = now;
    }
  }
  // Billing follows the patient too: charges, receipts and refunds.
  for (const record of [
    ...database.charges,
    ...database.billPayments,
    ...database.refunds,
  ]) {
    if (record.patientId === source.id) record.patientId = target.id;
  }

  // Allergies found in the emergency department must not be lost.
  const targetBefore = { ...target };
  if (source.allergyStatus === "known") {
    target.allergies = combineAllergies(target.allergies, source.allergies);
    target.allergyStatus = "known";
  } else if (
    source.allergyStatus === "none" &&
    target.allergyStatus === "unknown"
  ) {
    target.allergyStatus = "none";
  }
  // BR-REG-20: the merge shows in the target's history, even with no field
  // changed, so staff can see where the visits came from.
  const mergeNote = {
    field: "mergedFrom",
    from: "",
    to: `${source.mrn} (${source.temporaryAlias})`,
  };
  recordCorrection(database, target, {
    kind: "merge",
    changes: [...diffPatient(targetBefore, target), mergeNote],
    reason,
    by: account.fullName,
    at: now,
  });
  recordCorrection(database, source, {
    kind: "merge",
    changes: [{ field: "mergedInto", from: "", to: target.mrn }],
    reason,
    by: account.fullName,
    at: now,
  });

  Object.assign(source, {
    identityStatus: "merged",
    mergedInto: {
      intoPatientId: target.id,
      intoMrn: target.mrn,
      mergedAt: now,
      mergedBy: account.fullName,
      reason: reason.trim(),
    },
    updatedAt: now,
  });

  // The reason may name the patient, so it stays on the record, not in the log.
  recordEvent(database, {
    category: "patient",
    action: "patient.merge",
    severity: "warning",
    message: `Temporary record ${source.mrn} (${source.temporaryAlias}) merged into ${target.mrn}; ${moved.length} visit${moved.length === 1 ? "" : "s"} moved`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return target;
}

/** BR-REG-20, 22: a record's correction history, newest first. */
async function listCorrections(patientId: string): Promise<PatientCorrection[]> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");
  const patient = findOwnPatient(database, facility.id, patientId);
  return database.patientCorrections
    .filter((item) => item.patientId === patient.id)
    .sort((a, b) => b.changedAt.localeCompare(a.changedAt));
}

export const patientsMock = {
  listCorrections,
  listPatients,
  getPatient,
  getPatientByMrn,
  checkForExistingRecords,
  registerPatient,
  updatePatient,
  mergePatient,
};
