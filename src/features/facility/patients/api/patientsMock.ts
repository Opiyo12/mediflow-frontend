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
  getIssueText,
  normaliseIdNumber,
  UNIQUE_ID_TYPES,
} from "../registrationRules";
import type {
  DuplicateReason,
  Patient,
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

/** "Riverside General Hospital" -> "RGH": the start of every MRN. */
function getMrnPrefix(facilityName: string): string {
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
function getNextMrn(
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

function facilityPatients(database: MockDatabase, facilityId: string) {
  return database.patients.filter(
    (patient) => patient.facilityId === facilityId,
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
    facilityPatients(database, facilityId).find(
      (patient) =>
        patient.id !== ignorePatientId &&
        patient.identifier.type === type &&
        normaliseIdNumber(patient.identifier.number) === wanted,
    ) ?? null
  );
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
  return facilityPatients(database, facility.id).sort((a, b) =>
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
 */
async function checkForExistingRecords(input: PatientInput): Promise<{
  sameIdRecord: Patient | null;
  potentialDuplicates: PotentialDuplicate[];
}> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");
  const name = `${input.firstName} ${input.lastName}`.toLowerCase();
  const birthYear = input.dateOfBirth.slice(0, 4);

  const potentialDuplicates = facilityPatients(database, facility.id)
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
    sameIdRecord: findRecordWithSameId(database, facility.id, input),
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
    id: createId("pat"),
    facilityId: facility.id,
    mrn: getNextMrn(database, facility.id, facility.name),
    registeredAt: now,
    registeredBy: account.fullName,
    updatedAt: now,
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
 */
async function updatePatient(
  patientId: string,
  input: PatientInput,
  expectedUpdatedAt: string,
): Promise<Patient> {
  await fakeNetworkDelay(600);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.edit");
  const patient = findOwnPatient(database, facility.id, patientId);

  if (patient.updatedAt !== expectedUpdatedAt) {
    throw new ApiError(englishText("patients.error.changedMeanwhile"), 409);
  }
  assertValidInput(database, facility.id, input, patient.id);

  Object.assign(patient, input, { updatedAt: new Date().toISOString() });

  recordEvent(database, {
    category: "patient",
    action: "patient.update",
    message: `Patient ${patient.mrn}: demographics updated`,
    facilityId: facility.id,
  });
  writeMockDb(database);
  return patient;
}

export const patientsMock = {
  listPatients,
  getPatient,
  getPatientByMrn,
  checkForExistingRecords,
  registerPatient,
  updatePatient,
};
