import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";

/** "/patients/pat-r1": the patient record. */
export function getPatientRecordUrl(patientId: string): string {
  return generatePath(ROUTES.patientRecord, { patientId });
}

export function getEditPatientUrl(patientId: string): string {
  return generatePath(ROUTES.editPatient, { patientId });
}

/** "/patients/mrn/RGH-00013": finds the patient by MRN, then opens the record. */
export function getPatientByMrnUrl(mrn: string): string {
  return generatePath(ROUTES.patientByMrn, { mrn });
}

/**
 * The full link inside the QR code on the patient card, e.g.
 * "https://mediflow.example/patients/mrn/RGH-00013".
 * Only the MRN is in it, never the name (BR-REG-17).
 */
export function getPatientScanLink(mrn: string): string {
  return `${window.location.origin}${getPatientByMrnUrl(mrn)}`;
}

/**
 * A desk scanner "types" what it reads into the search box, like a keyboard.
 * When that is a card's link, keep only the MRN:
 *   "https://…/patients/mrn/RGH-00013" -> "RGH-00013"
 * Anything else is returned unchanged.
 */
export function readScannedText(text: string): string {
  const match = text.trim().match(/\/patients\/mrn\/([A-Za-z0-9-]+)\/?$/);
  return match ? match[1].toUpperCase() : text;
}
