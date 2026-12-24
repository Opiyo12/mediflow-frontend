import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { Patient, PatientInput, PotentialDuplicate } from "../types";
import { patientsMock } from "./patientsMock";

/*
  Server calls for patients (Patient registration module).
  The server knows the facility from the sign-in token, and checks every
  business rule itself (see ../registrationRules.ts).
*/

async function listPatients(): Promise<Patient[]> {
  if (USE_MOCK_API) return patientsMock.listPatients();
  return apiRequest<Patient[]>("/patients");
}

async function getPatient(patientId: string): Promise<Patient> {
  if (USE_MOCK_API) return patientsMock.getPatient(patientId);
  return apiRequest<Patient>(`/patients/${patientId}`);
}

/** Finds a patient by the MRN on their card. */
async function getPatientByMrn(mrn: string): Promise<Patient> {
  if (USE_MOCK_API) return patientsMock.getPatientByMrn(mrn);
  return apiRequest<Patient>(`/patients/by-mrn/${encodeURIComponent(mrn)}`);
}

/**
 * Before registering: a record with the same ID document (registering is then
 * refused), and records that may be the same person, with the reason.
 */
async function checkForExistingRecords(input: PatientInput): Promise<{
  sameIdRecord: Patient | null;
  potentialDuplicates: PotentialDuplicate[];
}> {
  if (USE_MOCK_API) return patientsMock.checkForExistingRecords(input);
  return apiRequest("/patients/existing-records", {
    method: "POST",
    body: input,
  });
}

async function registerPatient(input: PatientInput): Promise<Patient> {
  if (USE_MOCK_API) return patientsMock.registerPatient(input);
  return apiRequest<Patient>("/patients", { method: "POST", body: input });
}

/** `expectedUpdatedAt`: the version opened, so two clerks can't overwrite each other. */
async function updatePatient(
  patientId: string,
  input: PatientInput,
  expectedUpdatedAt: string,
): Promise<Patient> {
  if (USE_MOCK_API) {
    return patientsMock.updatePatient(patientId, input, expectedUpdatedAt);
  }
  return apiRequest<Patient>(`/patients/${patientId}`, {
    method: "PUT",
    body: { ...input, expectedUpdatedAt },
  });
}

export const patientsApi = {
  listPatients,
  getPatient,
  getPatientByMrn,
  checkForExistingRecords,
  registerPatient,
  updatePatient,
};
