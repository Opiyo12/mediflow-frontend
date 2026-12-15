import type { UserRole } from "@/features/auth";
import type { Facility } from "@/features/facilities";
import { SEED_DATA } from "./seedData";

/*
  A tiny fake database for the mock API (VITE_USE_MOCK_API=true).
  It is saved in the browser's localStorage, so data you create
  (facilities, users) is still there after a page refresh.

  To start again from the demo data, run this in the browser console:
    localStorage.removeItem("mediflow.mockDb")
*/

const STORAGE_KEY = "mediflow.mockDb";

/** A facility as stored. Admin and staff details are worked out from `users`. */
export type FacilityRecord = Omit<
  Facility,
  "adminName" | "adminEmail" | "staffCount"
>;

/** A user account as stored, including the password (mock only!). */
export interface UserRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  /** `null` for super admins. */
  facilityId: string | null;
  password: string;
}

export interface MockDatabase {
  facilities: FacilityRecord[];
  users: UserRecord[];
}

export function readMockDb(): MockDatabase {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved) as MockDatabase;
    } catch {
      // Broken data: fall back to the demo data below.
    }
  }
  return structuredClone(SEED_DATA);
}

export function writeMockDb(database: MockDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}

/** Pretends to wait for a network request, so loading states can be seen. */
export function fakeNetworkDelay(milliseconds = 600) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** Creates a short unique id, e.g. "fac-1a2b3c4d". */
export function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
