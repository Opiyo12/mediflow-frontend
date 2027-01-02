// Imported from the files directly (not "@/features/roles") to avoid a loop:
// these features themselves use this mock database.
import { DEFAULT_PLANS } from "@/features/plans/defaultPlans";
import type {
  AuditCategory,
  AuditEvent,
  AuditSeverity,
} from "@/features/audit/types";
import { DEFAULT_ROLES } from "@/features/roles/defaultRoles";
import type { MockDatabase } from "./mockDb";
import { RIVERSIDE_LOGO } from "./seedLogos";
import {
  SEED_CASH_SHIFTS,
  SEED_CHARGES,
  SEED_PRICE_ITEMS,
} from "./seedBilling";
import { SEED_LAB_ORDERS } from "./seedLabOrders";
import { SEED_PATIENTS } from "./seedPatients";
import { SEED_TRIAGE, SEED_VISITS } from "./seedVisits";
import { SEED_TICKETS } from "./seedTickets";

/*
  Demo data the mock database starts with.
  All names, emails, numbers and addresses are made up.
*/

/** Every demo account uses this password. */
export const DEMO_PASSWORD = "password123";

export const SEED_DATA: MockDatabase = {
  /* ---------- Roles: the built-in roles every facility starts with ---------- */
  roles: DEFAULT_ROLES.map((role) => ({
    ...role,
    isBuiltIn: true,
    updatedAt: "2026-08-01T08:00:00.000Z",
  })),

  /* ---------- Plans: Trial, Basic and Premium ---------- */
  plans: DEFAULT_PLANS,

  /* ---------- Modules switched on for the whole platform ---------- */
  // Core modules (registration, OPD, billing) are always on, so they are not listed.
  // Beta modules still off: patient engagement, OT, HR, integrations.
  enabledModules: [
    "appointments",
    "queue",
    "emergency",
    "maternity",
    "blood_bank",
    "dietary_housekeeping",
    "ipd",
    "bed_management",
    "nursing",
    "icu",
    "discharge",
    "laboratory",
    "radiology",
    "pharmacy",
    "insurance",
    "inventory",
    "dashboards",
  ],
  /* ---------- Accounts: one per person, shared by the whole platform ---------- */
  accounts: [
    {
      id: "acc-1",
      fullName: "Alex Morgan",
      email: "super@mediflow.test",
      isSuperAdmin: true,
      isLocked: false,
      lastSignInAt: "2026-12-17T07:45:00.000Z",
      createdAt: "2026-08-01T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-2",
      fullName: "Grace Miller",
      email: "admin@riverside.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-16T15:20:00.000Z",
      createdAt: "2026-09-02T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-3",
      fullName: "Daniel Brooks",
      email: "doctor@riverside.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-17T06:10:00.000Z",
      createdAt: "2026-09-05T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-4",
      fullName: "Amina Yusuf",
      email: "pharmacy@riverside.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-12T09:00:00.000Z",
      createdAt: "2026-09-05T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-5",
      fullName: "Peter Collins",
      email: "reception@riverside.test",
      isSuperAdmin: false,
      isLocked: true,
      lastSignInAt: "2026-11-28T10:30:00.000Z",
      createdAt: "2026-09-06T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-6",
      fullName: "Maria Santos",
      email: "admin@hillcrest.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-15T08:05:00.000Z",
      createdAt: "2026-10-15T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-7",
      fullName: "John Carter",
      email: "cashier@hillcrest.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-09T13:40:00.000Z",
      createdAt: "2026-10-16T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-8",
      fullName: "Faith Okafor",
      email: "admin@sunrise.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-11-30T11:00:00.000Z",
      createdAt: "2026-10-01T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-9",
      fullName: "Henry Ward",
      email: "admin@oldtown.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-10-02T09:15:00.000Z",
      createdAt: "2026-08-10T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-10",
      fullName: "Joy Wambui",
      email: "nurse@riverside.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-23T07:00:00.000Z",
      createdAt: "2026-12-01T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    // Two laboratory technicians: one enters results, the other verifies them.
    {
      id: "acc-11",
      fullName: "Ruth Achieng",
      email: "lab@riverside.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-24T07:00:00.000Z",
      createdAt: "2026-12-01T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    {
      id: "acc-12",
      fullName: "Moses Okello",
      email: "labhead@riverside.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-24T07:00:00.000Z",
      createdAt: "2026-12-01T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
    // Riverside's cashier: takes payments, closes the cash shift.
    {
      id: "acc-13",
      fullName: "Peter Otieno",
      email: "cashier@riverside.test",
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: "2026-12-24T07:00:00.000Z",
      createdAt: "2026-12-01T08:00:00.000Z",
      password: DEMO_PASSWORD,
    },
  ],

  /* ---------- Memberships: who works where, with which role ---------- */
  memberships: [
    // Riverside General Hospital
    membership(
      "mem-1",
      "acc-2",
      "fac-riverside",
      "facility_admin",
      "2026-09-02",
    ),
    membership("mem-2", "acc-3", "fac-riverside", "doctor", "2026-09-05"),
    membership("mem-3", "acc-4", "fac-riverside", "pharmacist", "2026-09-05"),
    membership("mem-4", "acc-5", "fac-riverside", "receptionist", "2026-09-06"),
    membership("mem-11", "acc-10", "fac-riverside", "nurse", "2026-12-01"),
    membership(
      "mem-12",
      "acc-11",
      "fac-riverside",
      "lab_technician",
      "2026-12-01",
    ),
    membership(
      "mem-13",
      "acc-12",
      "fac-riverside",
      "lab_technician",
      "2026-12-01",
    ),
    membership("mem-14", "acc-13", "fac-riverside", "cashier", "2026-12-01"),
    // Hillcrest Medical Centre
    membership(
      "mem-5",
      "acc-6",
      "fac-hillcrest",
      "facility_admin",
      "2026-10-15",
    ),
    membership("mem-6", "acc-7", "fac-hillcrest", "cashier", "2026-10-16"),
    // John Carter used to be a cashier at Riverside: he no longer works there
    membership(
      "mem-10",
      "acc-7",
      "fac-riverside",
      "cashier",
      "2026-09-10",
      "inactive",
    ),
    // Sunrise Family Clinic
    membership("mem-7", "acc-8", "fac-sunrise", "facility_admin", "2026-10-01"),
    // Lakeview Health Centre: Grace Miller REUSES her account as admin here too
    membership(
      "mem-8",
      "acc-2",
      "fac-lakeview",
      "facility_admin",
      "2026-12-10",
    ),
    // Old Town Clinic (closed)
    membership("mem-9", "acc-9", "fac-oldtown", "facility_admin", "2026-08-10"),
  ],

  /* ---------- Facilities ---------- */
  facilities: [
    {
      id: "fac-riverside",
      name: "Riverside General Hospital",
      registrationNumber: "MOH-HSP-2019-0412",
      logoUrl: RIVERSIDE_LOGO,
      labAllowsSelfVerification: false,
      billing: {
        currency: "UGX",
        paymentRule: "before_service",
        accountLimitPerVisit: 0,
      },
      type: "hospital",
      phone: "0700 100 200",
      email: "info@riverside.test",
      address: {
        street: "12 River Road",
        city: "Riverside",
        region: "Central District",
        country: "Uganda",
      },
      status: "active",
      modules: [
        "registration",
        "queue",
        "opd",
        "laboratory",
        "pharmacy",
        "billing",
        "ipd",
        "radiology",
        "emergency",
        "maternity",
      ],
      departments: [
        "opd",
        "emergency",
        "inpatient",
        "maternity",
        "surgery",
        "laboratory",
        "pharmacy",
        "radiology",
      ],
      subscription: {
        plan: "premium",
        deployment: "cloud",
        startedAt: "2026-09-02T08:00:00.000Z",
        endsAt: "2027-03-02T08:00:00.000Z", // paid up

        serverUrl: "",
      },
      createdAt: "2026-09-02T08:00:00.000Z",
    },
    {
      id: "fac-hillcrest",
      name: "Hillcrest Medical Centre",
      registrationNumber: "MOH-MC-2021-1187",
      logoUrl: "",
      labAllowsSelfVerification: false,
      billing: {
        currency: "UGX",
        paymentRule: "before_service",
        accountLimitPerVisit: 0,
      },
      type: "medical_center",
      phone: "0700 300 400",
      email: "info@hillcrest.test",
      address: {
        street: "4 Hill Street",
        city: "Hillcrest",
        region: "North District",
        country: "Uganda",
      },
      status: "active",
      modules: ["registration", "queue", "opd", "pharmacy", "billing"],
      departments: ["opd", "pharmacy", "billing"],
      subscription: {
        plan: "basic",
        deployment: "cloud",
        startedAt: "2026-10-22T08:00:00.000Z", // moved from the trial
        endsAt: "2026-12-22T08:00:00.000Z", // next payment due soon
        serverUrl: "",
      },
      createdAt: "2026-10-15T08:00:00.000Z",
    },
    {
      id: "fac-sunrise",
      name: "Sunrise Family Clinic",
      registrationNumber: "MOH-CLN-2022-0098",
      logoUrl: "",
      labAllowsSelfVerification: false,
      billing: {
        currency: "UGX",
        paymentRule: "before_service",
        accountLimitPerVisit: 0,
      },
      type: "clinic",
      phone: "0700 500 600",
      email: "info@sunrise.test",
      address: {
        street: "88 Lake Avenue",
        city: "Lakeside",
        region: "West District",
        country: "Uganda",
      },
      status: "suspended",
      modules: ["registration", "opd", "pharmacy"],
      departments: ["opd", "pharmacy"],
      subscription: {
        plan: "basic",
        deployment: "self_hosted",
        startedAt: "2026-10-01T08:00:00.000Z",
        endsAt: "2026-12-01T08:00:00.000Z", // unpaid since 1 December
        serverUrl: "https://mediflow.sunrise.test",
      },
      createdAt: "2026-10-01T08:00:00.000Z",
    },
    {
      id: "fac-lakeview",
      name: "Lakeview Health Centre",
      registrationNumber: "MOH-HC-2026-0311",
      logoUrl: "",
      labAllowsSelfVerification: false,
      billing: {
        currency: "UGX",
        paymentRule: "before_service",
        accountLimitPerVisit: 0,
      },
      type: "medical_center",
      phone: "0700 700 800",
      email: "info@lakeview.test",
      address: {
        street: "3 Shore Lane",
        city: "Lakeview",
        region: "West District",
        country: "Uganda",
      },
      status: "pending",
      modules: ["registration", "queue", "opd", "maternity"],
      departments: ["opd", "maternity"],
      subscription: {
        plan: "trial",
        deployment: "cloud",
        startedAt: "2026-12-10T08:00:00.000Z",
        endsAt: "2027-01-09T08:00:00.000Z",
        serverUrl: "",
      },
      createdAt: "2026-12-10T08:00:00.000Z",
    },
    {
      id: "fac-oldtown",
      name: "Old Town Clinic",
      registrationNumber: "MOH-CLN-2018-0050",
      logoUrl: "",
      labAllowsSelfVerification: false,
      billing: {
        currency: "UGX",
        paymentRule: "before_service",
        accountLimitPerVisit: 0,
      },
      type: "clinic",
      phone: "0700 900 100",
      email: "info@oldtown.test",
      address: {
        street: "1 Market Square",
        city: "Old Town",
        region: "South District",
        country: "Uganda",
      },
      status: "closed",
      modules: ["registration", "opd"],
      departments: ["opd"],
      subscription: {
        plan: "basic",
        deployment: "cloud",
        startedAt: "2026-08-10T08:00:00.000Z",
        endsAt: "2026-11-10T08:00:00.000Z",
        serverUrl: "",
      },
      createdAt: "2026-08-10T08:00:00.000Z",
    },
  ],

  /* ---------- Payments recorded by the MediFlow team ---------- */
  payments: [
    payment(
      "pay-1",
      "fac-oldtown",
      "basic",
      3,
      147,
      "2026-08-10",
      "2026-11-10",
    ),
    payment(
      "pay-2",
      "fac-riverside",
      "premium",
      3,
      447,
      "2026-09-02",
      "2026-12-02",
    ),
    payment("pay-3", "fac-sunrise", "basic", 1, 49, "2026-10-01", "2026-11-01"),
    payment(
      "pay-4",
      "fac-hillcrest",
      "basic",
      1,
      49,
      "2026-10-22",
      "2026-11-22",
    ),
    payment("pay-5", "fac-sunrise", "basic", 1, 49, "2026-11-01", "2026-12-01"),
    payment(
      "pay-7",
      "fac-hillcrest",
      "basic",
      1,
      49,
      "2026-11-21",
      "2026-12-22",
    ),
    payment(
      "pay-8",
      "fac-riverside",
      "premium",
      3,
      447,
      "2026-12-01",
      "2027-03-02",
    ),
  ],

  /* ---------- Support tickets (see seedTickets.ts) ---------- */
  tickets: SEED_TICKETS,

  /* ---------- Patients (see seedPatients.ts) ---------- */
  patients: SEED_PATIENTS,
  patientCorrections: [],

  /* ---------- Visits and triage (see seedVisits.ts) ---------- */
  visits: SEED_VISITS,
  triageAssessments: SEED_TRIAGE,
  consultations: [],
  labOrders: SEED_LAB_ORDERS,

  /* ---------- Billing (see seedBilling.ts) ---------- */
  priceItems: SEED_PRICE_ITEMS,
  charges: SEED_CHARGES,
  billPayments: [],
  refunds: [],
  cashShifts: SEED_CASH_SHIFTS,

  /* ---------- Audit log: every important change, platform-wide ---------- */
  // Each facility's Activity tab shows the entries with its facilityId.
  auditLog: [
    // Old Town Clinic
    event(
      "2026-08-10T08:00",
      "facility",
      "facility.register",
      "Facility registered",
      { facilityId: "fac-oldtown" },
    ),
    event(
      "2026-08-10T09:00",
      "facility",
      "facility.activate",
      "Facility activated",
      { facilityId: "fac-oldtown" },
    ),
    event(
      "2026-08-10T09:05",
      "subscription",
      "subscription.payment_recorded",
      "Payment recorded: 3 months ($147), paid until 10 Nov 2026",
      { facilityId: "fac-oldtown" },
    ),
    event(
      "2026-11-30T16:45",
      "facility",
      "facility.close",
      "Facility closed and archived",
      { facilityId: "fac-oldtown", severity: "warning" },
    ),
    // Riverside General Hospital
    event(
      "2026-09-02T08:00",
      "facility",
      "facility.register",
      "Facility registered",
      { facilityId: "fac-riverside" },
    ),
    event(
      "2026-09-02T08:01",
      "facility",
      "facility.admin_added",
      "Grace Miller added as facility administrator (new account)",
      { facilityId: "fac-riverside" },
    ),
    event(
      "2026-09-02T09:30",
      "facility",
      "facility.activate",
      "Facility activated",
      { facilityId: "fac-riverside" },
    ),
    event(
      "2026-09-02T09:35",
      "subscription",
      "subscription.payment_recorded",
      "Payment recorded: 3 months ($447), paid until 2 Dec 2026",
      { facilityId: "fac-riverside" },
    ),
    event(
      "2026-12-01T09:00",
      "subscription",
      "subscription.payment_recorded",
      "Payment recorded: 3 months ($447), paid until 2 Mar 2027",
      { facilityId: "fac-riverside" },
    ),
    // Sunrise Family Clinic
    event(
      "2026-10-01T08:00",
      "facility",
      "facility.register",
      "Facility registered",
      { facilityId: "fac-sunrise" },
    ),
    event(
      "2026-10-01T08:01",
      "facility",
      "facility.admin_added",
      "Faith Okafor added as facility administrator (new account)",
      { facilityId: "fac-sunrise" },
    ),
    event(
      "2026-10-01T11:00",
      "facility",
      "facility.activate",
      "Facility activated",
      { facilityId: "fac-sunrise" },
    ),
    event(
      "2026-10-01T11:05",
      "subscription",
      "subscription.payment_recorded",
      "Payment recorded: 1 month ($49), paid until 1 Nov 2026",
      { facilityId: "fac-sunrise" },
    ),
    event(
      "2026-11-01T09:00",
      "subscription",
      "subscription.payment_recorded",
      "Payment recorded: 1 month ($49), paid until 1 Dec 2026",
      { facilityId: "fac-sunrise" },
    ),
    event(
      "2026-12-12T14:20",
      "facility",
      "facility.suspend",
      "Facility suspended (payment overdue)",
      { facilityId: "fac-sunrise", severity: "warning" },
    ),
    // Hillcrest Medical Centre
    event(
      "2026-10-15T08:00",
      "facility",
      "facility.register",
      "Facility registered",
      { facilityId: "fac-hillcrest" },
    ),
    event(
      "2026-10-15T08:01",
      "facility",
      "facility.admin_added",
      "Maria Santos added as facility administrator (new account)",
      { facilityId: "fac-hillcrest" },
    ),
    event(
      "2026-10-15T10:00",
      "facility",
      "facility.activate",
      "Facility activated",
      { facilityId: "fac-hillcrest" },
    ),
    event(
      "2026-10-22T09:00",
      "subscription",
      "subscription.plan_changed",
      "Plan changed from Trial to Basic",
      { facilityId: "fac-hillcrest" },
    ),
    event(
      "2026-10-22T09:05",
      "subscription",
      "subscription.payment_recorded",
      "Payment recorded: 1 month ($49), paid until 22 Nov 2026",
      { facilityId: "fac-hillcrest" },
    ),
    event(
      "2026-11-21T09:00",
      "subscription",
      "subscription.payment_recorded",
      "Payment recorded: 1 month ($49), paid until 22 Dec 2026",
      { facilityId: "fac-hillcrest" },
    ),
    // Lakeview Health Centre
    event(
      "2026-12-10T08:00",
      "facility",
      "facility.register",
      "Facility registered",
      { facilityId: "fac-lakeview" },
    ),
    event(
      "2026-12-10T08:01",
      "facility",
      "facility.admin_added",
      "Grace Miller added as facility administrator (existing account)",
      { facilityId: "fac-lakeview" },
    ),

    // Platform-wide changes
    event(
      "2026-11-05T10:15",
      "module",
      "module.enable",
      "Blood bank switched on for the platform",
    ),
    event(
      "2026-11-20T15:40",
      "module",
      "module.disable",
      "Patient engagement switched off for the platform",
      { severity: "warning" },
    ),
    event(
      "2026-12-02T11:10",
      "role",
      "role.update",
      "Permissions of Nurse updated: 3 added, 1 removed",
    ),
    event(
      "2026-11-29T10:00",
      "user",
      "user.lock",
      "Account locked: Peter Collins (reception@riverside.test)",
      { severity: "warning" },
    ),

    // Sign-ins
    event(
      "2026-12-14T08:30",
      "security",
      "auth.sign_in_failed",
      "Sign-in refused: facility is suspended",
      {
        facilityId: "fac-sunrise",
        severity: "warning",
        actor: ["Faith Okafor", "admin@sunrise.test"],
      },
    ),
    event(
      "2026-12-15T09:12",
      "security",
      "auth.sign_in_failed",
      "Sign-in refused: account locked",
      {
        severity: "warning",
        actor: ["Peter Collins", "reception@riverside.test"],
      },
    ),
    event("2026-12-16T15:20", "security", "auth.sign_in", "Signed in", {
      facilityId: "fac-riverside",
      actor: ["Grace Miller", "admin@riverside.test"],
    }),
    event(
      "2026-12-16T22:05",
      "security",
      "auth.sign_in_failed",
      "Sign-in refused: unknown email",
      {
        severity: "warning",
        actor: ["Unknown person", "admin@unknown-clinic.test"],
      },
    ),
    event(
      "2026-12-17T06:08",
      "security",
      "auth.sign_in_failed",
      "Sign-in refused: wrong password",
      {
        severity: "warning",
        actor: ["Daniel Brooks", "doctor@riverside.test"],
      },
    ),
    event("2026-12-17T06:10", "security", "auth.sign_in", "Signed in", {
      facilityId: "fac-riverside",
      actor: ["Daniel Brooks", "doctor@riverside.test"],
    }),
    event("2026-12-17T07:45", "security", "auth.sign_in", "Signed in"),

    // Support
    event(
      "2026-12-14T09:40",
      "support",
      "support.assign",
      "Ticket #1001 assigned to Alex Morgan",
      { facilityId: "fac-riverside" },
    ),
    event(
      "2026-12-09T16:00",
      "support",
      "support.status",
      "Ticket #1005 status: In progress → Resolved",
      { facilityId: "fac-riverside" },
    ),
  ],
};

/* Small helpers that keep the lists above short and readable. */

function membership(
  id: string,
  accountId: string,
  facilityId: string,
  role: MockDatabase["memberships"][number]["role"],
  date: string,
  status: "active" | "inactive" = "active",
) {
  return {
    id,
    accountId,
    facilityId,
    role,
    status,
    createdAt: `${date}T08:00:00.000Z`,
  };
}

function payment(
  id: string,
  facilityId: string,
  plan: MockDatabase["payments"][number]["plan"],
  months: number,
  amount: number,
  date: string,
  paidUntil: string,
) {
  return {
    id,
    facilityId,
    plan,
    months,
    amount,
    paidUntil: `${paidUntil}T08:00:00.000Z`,
    recordedBy: "Alex Morgan",
    recordedAt: `${date}T09:00:00.000Z`,
  };
}

/** Short form of an audit event. The actor is Alex Morgan unless given. */
function event(
  dateTime: string,
  category: AuditCategory,
  action: string,
  message: string,
  options: {
    facilityId?: string;
    severity?: AuditSeverity;
    actor?: [name: string, email: string];
  } = {},
): AuditEvent {
  const [actorName, actorEmail] = options.actor ?? [
    "Alex Morgan",
    "super@mediflow.test",
  ];
  return {
    id: `evt-${dateTime}-${action}`,
    action,
    category,
    severity: options.severity ?? "info",
    message,
    actorName,
    actorEmail,
    facilityId: options.facilityId ?? null,
    facilityName: options.facilityId ? facilityName(options.facilityId) : null,
    createdAt: `${dateTime}:00.000Z`,
  };
}

/** The demo facilities' names, kept with each audit event. */
function facilityName(facilityId: string): string {
  const names: Record<string, string> = {
    "fac-riverside": "Riverside General Hospital",
    "fac-hillcrest": "Hillcrest Medical Centre",
    "fac-sunrise": "Sunrise Family Clinic",
    "fac-lakeview": "Lakeview Health Centre",
    "fac-oldtown": "Old Town Clinic",
  };
  return names[facilityId] ?? facilityId;
}
