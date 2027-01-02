import type { TenantMembership, UserAccount } from "@/features/accounts";
import type { AuditEvent } from "@/features/audit";
import type { ModuleKey } from "@/features/modules";
import type { Payment, Plan } from "@/features/plans";
import type { Role } from "@/features/roles";
import type { SupportTicket } from "@/features/support";
import type {
  Patient,
  PatientCorrection,
} from "@/features/facility/patients/types";
import type {
  CashShift,
  Charge,
  Payment as BillPayment,
  PriceItem,
  Refund,
} from "@/features/facility/billing/types";
import type { LabOrder } from "@/features/facility/laboratory/types";
import type {
  Consultation,
  TriageAssessment,
  Visit,
} from "@/features/facility/visits/types";
import type { Facility } from "@/features/super-admin/facilities";
import { SEED_DATA } from "./seedData";

/*
  A tiny fake database for the mock API (VITE_USE_MOCK_API=true).
  It is saved in the browser's localStorage, so data you create
  is still there after a page refresh.

  To start again from the demo data, run this in the browser console:
    localStorage.removeItem("mediflow.mockDb.v21")
*/

const STORAGE_KEY = "mediflow.mockDb.v21";

/** An account as stored, including the password (mock only!). */
export interface AccountRecord extends UserAccount {
  password: string;
}

/** A facility as stored. Admin and staff details are worked out from `memberships`. */
export type FacilityRecord = Omit<
  Facility,
  "adminName" | "adminEmail" | "staffCount"
>;

/** A role as stored. The staff count is worked out from `memberships`. */
export type RoleRecord = Omit<Role, "staffCount">;

export interface MockDatabase {
  /** Modules switched on for the whole platform (core modules are always on, even if missing here). */
  enabledModules: ModuleKey[];
  roles: RoleRecord[];
  plans: Plan[];
  accounts: AccountRecord[];
  memberships: TenantMembership[];
  facilities: FacilityRecord[];
  payments: Payment[];
  tickets: SupportTicket[];
  /** Every important change, platform-wide. A facility's Activity tab shows its own entries. */
  auditLog: AuditEvent[];
  /** Patients of every facility. Each facility only ever sees its own. */
  patients: Patient[];
  /** Every change to a patient record (BR-REG-20). Never edited or deleted. */
  patientCorrections: PatientCorrection[];
  /** Visits of every facility (emergency and outpatient). */
  visits: Visit[];
  /** Triage assessments; each belongs to a visit. */
  triageAssessments: TriageAssessment[];
  /** Outpatient consultations; each belongs to a visit. */
  consultations: Consultation[];
  /** Laboratory orders (one test each), with their specimen and results. */
  labOrders: LabOrder[];
  /** Billing: each facility's prices, the charges of every service, receipts, refunds, shifts. */
  priceItems: PriceItem[];
  charges: Charge[];
  billPayments: BillPayment[];
  refunds: Refund[];
  cashShifts: CashShift[];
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

/** A simple random first password, e.g. "Mf-4k9x2a". Mock only. */
export function createTemporaryPassword(): string {
  return `Mf-${Math.random().toString(36).slice(2, 8)}`;
}

/** Creates a short unique id, e.g. "fac-1a2b3c4d". */
export function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
