import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { FacilityRecord, UserRecord } from "@/mocks/mockDb";
import type {
  CreatedFacility,
  Facility,
  FacilityStatus,
  FacilityType,
  NewFacilityInput,
} from "../types";

/*
  FAKE version of the facilities API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in facilitiesApi.ts.
*/

/** Adds the admin and staff details to a stored facility. */
function toFacility(record: FacilityRecord, users: UserRecord[]): Facility {
  const staff = users.filter((user) => user.facilityId === record.id);
  const admin = staff.find((user) => user.role === "facility_admin");

  return {
    ...record,
    adminName: admin?.fullName ?? "Not assigned",
    adminEmail: admin?.email ?? "",
    staffCount: staff.length,
  };
}

/** A simple random first password, e.g. "Mf-4k9x2a". Mock only. */
function createTemporaryPassword(): string {
  return `Mf-${Math.random().toString(36).slice(2, 8)}`;
}

async function listFacilities(): Promise<Facility[]> {
  await fakeNetworkDelay();
  const database = readMockDb();

  return database.facilities
    .map((record) => toFacility(record, database.users))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
}

async function getFacility(facilityId: string): Promise<Facility> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const record = database.facilities.find((item) => item.id === facilityId);

  if (!record) {
    throw new Error("This facility could not be found.");
  }
  return toFacility(record, database.users);
}

async function createFacility(
  input: NewFacilityInput,
): Promise<CreatedFacility> {
  await fakeNetworkDelay(900);
  const database = readMockDb();
  const adminEmail = input.adminEmail.trim().toLowerCase();

  if (database.users.some((user) => user.email === adminEmail)) {
    throw new Error(
      "This administrator email is already used by another account.",
    );
  }

  const facility: FacilityRecord = {
    id: createId("fac"),
    name: input.name.trim(),
    type: input.type as FacilityType,
    location: input.location.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    status: "active",
    createdAt: new Date().toISOString(),
  };

  const temporaryPassword = createTemporaryPassword();

  database.facilities.push(facility);
  database.users.push({
    id: createId("usr"),
    fullName: input.adminName.trim(),
    email: adminEmail,
    role: "facility_admin",
    facilityId: facility.id,
    password: temporaryPassword,
  });
  writeMockDb(database);

  return {
    facility: toFacility(facility, database.users),
    temporaryPassword,
  };
}

async function updateFacilityStatus(
  facilityId: string,
  status: FacilityStatus,
): Promise<Facility> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const record = database.facilities.find((item) => item.id === facilityId);

  if (!record) {
    throw new Error("This facility could not be found.");
  }

  record.status = status;
  writeMockDb(database);
  return toFacility(record, database.users);
}

export const facilitiesMock = {
  listFacilities,
  getFacility,
  createFacility,
  updateFacilityStatus,
};
