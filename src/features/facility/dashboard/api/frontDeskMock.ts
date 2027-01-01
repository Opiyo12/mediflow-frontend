import { isOpen } from "@/features/facility/visits/triageRules";
import { requirePermission } from "@/mocks/callerWorkplace";
import { fakeNetworkDelay, readMockDb } from "@/mocks/mockDb";
import type { FrontDeskStats } from "./frontDeskApi";

/*
  FAKE version of the front-desk numbers (VITE_USE_MOCK_API=true).
  Only the caller's facility, only with registration.view. Counts only:
  no names leave the server for this.
*/

/** true = the time is today, on this computer's calendar (the real server uses the facility's time zone). */
function isToday(isoTime: string, now = new Date()): boolean {
  const time = new Date(isoTime);
  return (
    time.getFullYear() === now.getFullYear() &&
    time.getMonth() === now.getMonth() &&
    time.getDate() === now.getDate()
  );
}

async function getFrontDeskStats(): Promise<FrontDeskStats> {
  await fakeNetworkDelay(250);
  const database = readMockDb();
  const { facility } = requirePermission(database, "registration.view");

  const patients = database.patients.filter(
    (patient) =>
      patient.facilityId === facility.id &&
      patient.identityStatus !== "merged",
  );
  const visits = database.visits.filter(
    (visit) => visit.facilityId === facility.id,
  );
  const openVisits = visits.filter(isOpen);
  const visitsToday = visits.filter((visit) => isToday(visit.arrivedAt));

  return {
    registeredPatients: patients.length,
    temporaryRecords: patients.filter(
      (patient) => patient.identityStatus === "temporary",
    ).length,
    newRegistrationsToday: patients.filter((patient) =>
      isToday(patient.registeredAt),
    ).length,
    opdVisitsToday: visitsToday.filter((visit) => visit.type === "outpatient")
      .length,
    emergencyVisitsToday: visitsToday.filter(
      (visit) => visit.type === "emergency",
    ).length,
    awaitingTriage: openVisits.filter(
      (visit) => visit.status === "awaiting_triage",
    ).length,
    infectionAlertsOpen: openVisits.filter((visit) => visit.infectionRisk)
      .length,
  };
}

export const frontDeskMock = { getFrontDeskStats };
