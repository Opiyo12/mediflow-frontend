import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type {
  AllergyStatus,
  Patient,
} from "@/features/facility/patients/types";
import type {
  CheckInInput,
  CloseVisitInput,
  Consultation,
  ConsultationInput,
  PregnancyInput,
  QuickRegistrationInput,
  StartVisitInput,
  TriageInput,
  Visit,
  VisitDetails,
  VisitSummary,
} from "../types";
import { visitsMock } from "./visitsMock";

/*
  Server calls for visits: emergency and outpatient visits, triage and
  consultations. The server knows the facility from the sign-in token and
  checks every rule itself (see ../triageRules.ts and ../opdRules.ts). Changes send `expectedUpdatedAt`,
  the version the person opened, so two people can't overwrite each other.
*/

/** The open emergency visits, in priority order, and how many closed today. */
async function getEmergencyBoard(): Promise<{
  visits: VisitSummary[];
  closedToday: number;
}> {
  if (USE_MOCK_API) return visitsMock.getEmergencyBoard();
  return apiRequest("/emergency/board");
}

/** One click: a temporary patient record and its emergency visit. */
async function quickRegister(
  input: QuickRegistrationInput,
): Promise<VisitSummary> {
  if (USE_MOCK_API) return visitsMock.quickRegister(input);
  return apiRequest<VisitSummary>("/emergency/quick-registrations", {
    method: "POST",
    body: input,
  });
}

/** An emergency visit for a patient who already has a record. */
async function startEmergencyVisit(
  patientId: string,
  input: StartVisitInput,
): Promise<VisitSummary> {
  if (USE_MOCK_API) return visitsMock.startEmergencyVisit(patientId, input);
  return apiRequest<VisitSummary>("/emergency/visits", {
    method: "POST",
    body: { patientId, ...input },
  });
}

async function getVisit(visitId: string): Promise<VisitDetails> {
  if (USE_MOCK_API) return visitsMock.getVisit(visitId);
  return apiRequest<VisitDetails>(`/visits/${visitId}`);
}

async function recordTriage(
  visitId: string,
  input: TriageInput,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  if (USE_MOCK_API) {
    return visitsMock.recordTriage(visitId, input, expectedUpdatedAt);
  }
  return apiRequest<VisitSummary>(`/visits/${visitId}/triage`, {
    method: "POST",
    body: { ...input, expectedUpdatedAt },
  });
}

async function startTreatment(
  visitId: string,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  if (USE_MOCK_API)
    return visitsMock.startTreatment(visitId, expectedUpdatedAt);
  return apiRequest<VisitSummary>(`/visits/${visitId}/start-treatment`, {
    method: "POST",
    body: { expectedUpdatedAt },
  });
}

async function closeVisit(
  visitId: string,
  input: CloseVisitInput,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  if (USE_MOCK_API) {
    return visitsMock.closeVisit(visitId, input, expectedUpdatedAt);
  }
  return apiRequest<VisitSummary>(`/visits/${visitId}/close`, {
    method: "POST",
    body: { ...input, expectedUpdatedAt },
  });
}

/** A patient's visits, newest first (for the patient record). */
async function listPatientVisits(patientId: string): Promise<VisitSummary[]> {
  if (USE_MOCK_API) return visitsMock.listPatientVisits(patientId);
  return apiRequest<VisitSummary[]>(`/patients/${patientId}/visits`);
}

/* ---------------- Outpatient (OPD) ---------------- */

/** The open outpatient visits, in priority order, and how many closed today. */
async function getOpdBoard(): Promise<{
  visits: VisitSummary[];
  closedToday: number;
  canTransfer: boolean;
}> {
  if (USE_MOCK_API) return visitsMock.getOpdBoard();
  return apiRequest("/opd/board");
}

/** Checks a registered patient in to an outpatient clinic. */
async function checkIn(
  patientId: string,
  input: CheckInInput,
): Promise<VisitSummary> {
  if (USE_MOCK_API) return visitsMock.checkIn(patientId, input);
  return apiRequest<VisitSummary>("/opd/check-ins", {
    method: "POST",
    body: { patientId, ...input },
  });
}

async function transferToEmergency(
  visitId: string,
  expectedUpdatedAt: string,
): Promise<VisitSummary> {
  if (USE_MOCK_API) {
    return visitsMock.transferToEmergency(visitId, expectedUpdatedAt);
  }
  return apiRequest<VisitSummary>(`/visits/${visitId}/transfer-to-emergency`, {
    method: "POST",
    body: { expectedUpdatedAt },
  });
}

async function getConsultation(visitId: string): Promise<Consultation | null> {
  if (USE_MOCK_API) return visitsMock.getConsultation(visitId);
  return apiRequest<Consultation | null>(`/visits/${visitId}/consultation`);
}

async function startConsultation(
  visitId: string,
  expectedUpdatedAt: string,
): Promise<Consultation> {
  if (USE_MOCK_API) {
    return visitsMock.startConsultation(visitId, expectedUpdatedAt);
  }
  return apiRequest<Consultation>(`/visits/${visitId}/consultation`, {
    method: "POST",
    body: { expectedUpdatedAt },
  });
}

async function saveConsultationDraft(
  visitId: string,
  input: ConsultationInput,
  expectedUpdatedAt: string,
): Promise<Consultation> {
  if (USE_MOCK_API) {
    return visitsMock.saveConsultationDraft(visitId, input, expectedUpdatedAt);
  }
  return apiRequest<Consultation>(`/visits/${visitId}/consultation`, {
    method: "PUT",
    body: { ...input, expectedUpdatedAt },
  });
}

/** `confirmPendingResults`: sign even though some laboratory results are still to come. */
async function signConsultation(
  visitId: string,
  input: ConsultationInput,
  expectedUpdatedAt: string,
  confirmPendingResults = false,
): Promise<Consultation> {
  if (USE_MOCK_API) {
    return visitsMock.signConsultation(
      visitId,
      input,
      expectedUpdatedAt,
      confirmPendingResults,
    );
  }
  return apiRequest<Consultation>(`/visits/${visitId}/consultation/sign`, {
    method: "POST",
    body: { ...input, expectedUpdatedAt, confirmPendingResults },
  });
}

async function addAddendum(
  visitId: string,
  text: string,
  expectedUpdatedAt: string,
): Promise<Consultation> {
  if (USE_MOCK_API) {
    return visitsMock.addAddendum(visitId, text, expectedUpdatedAt);
  }
  return apiRequest<Consultation>(`/visits/${visitId}/consultation/addenda`, {
    method: "POST",
    body: { text, expectedUpdatedAt },
  });
}

/** Records the patient's allergy status during a consultation. */
async function recordAllergies(
  visitId: string,
  allergyStatus: AllergyStatus,
  allergies: string,
  expectedPatientUpdatedAt: string,
): Promise<Patient> {
  if (USE_MOCK_API) {
    return visitsMock.recordAllergies(
      visitId,
      allergyStatus,
      allergies,
      expectedPatientUpdatedAt,
    );
  }
  return apiRequest<Patient>(`/visits/${visitId}/patient-allergies`, {
    method: "PUT",
    body: { allergyStatus, allergies, expectedPatientUpdatedAt },
  });
}

/** Records this visit's pregnancy status during a consultation (BR-PRG-04). */
async function recordPregnancy(
  visitId: string,
  input: PregnancyInput,
  expectedUpdatedAt: string,
): Promise<Visit> {
  if (USE_MOCK_API) {
    return visitsMock.recordPregnancy(visitId, input, expectedUpdatedAt);
  }
  return apiRequest<Visit>(`/visits/${visitId}/pregnancy`, {
    method: "PUT",
    body: { ...input, expectedUpdatedAt },
  });
}

export const visitsApi = {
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
