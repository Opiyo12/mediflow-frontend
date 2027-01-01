import { currencyForCountry } from "@/features/facility/billing/billingRules";
import {
  CORE_MODULE_KEYS,
  getEnglishModuleNames,
  withRequiredModules,
} from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import { addDays, getModulesOutsidePlan } from "@/features/plans";
import type { PlanKey } from "@/features/plans";
import type { AuditEvent, AuditSeverity } from "@/features/audit";
import { recordEvent } from "@/mocks/auditLog";
import {
  createId,
  createTemporaryPassword,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { FacilityRecord, MockDatabase } from "@/mocks/mockDb";
import { ACTIONS_BY_STATUS, FACILITY_ACTIONS } from "../constants";
import type {
  ConfigurationValues,
  Facility,
  FacilityAction,
  FacilityMember,
  FacilityType,
  RegistrationForm,
  RegistrationResult,
} from "../types";

/*
  FAKE version of the facilities API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in facilitiesApi.ts.
*/

/* ---------------- Helpers ---------------- */

/** What the audit log says for each status change. */
const STATUS_EVENTS: Record<
  FacilityAction,
  { message: string; severity: AuditSeverity }
> = {
  activate: { message: "Facility activated", severity: "info" },
  suspend: { message: "Facility suspended", severity: "warning" },
  reinstate: { message: "Facility reinstated", severity: "info" },
  close: { message: "Facility closed and archived", severity: "warning" },
  restore: { message: "Facility restored from the archive", severity: "info" },
};

/** Writes a facility change to the audit log (it shows in the facility's Activity tab). */
function addFacilityEvent(
  database: MockDatabase,
  facilityId: string,
  action: string,
  message: string,
  severity: AuditSeverity = "info",
) {
  recordEvent(database, {
    category: "facility",
    action: `facility.${action}`,
    message,
    severity,
    facilityId,
  });
}

/** Finds a stored facility, or stops with a friendly error. */
function findFacility(database: MockDatabase, facilityId: string) {
  const record = database.facilities.find((item) => item.id === facilityId);
  if (!record) {
    throw new Error("This facility could not be found.");
  }
  return record;
}

/** The people who work at a facility: each membership joined with its account. */
function getMembers(
  database: MockDatabase,
  facilityId: string,
): FacilityMember[] {
  return database.memberships
    .filter((membership) => membership.facilityId === facilityId)
    .map((membership) => {
      const account = database.accounts.find(
        (item) => item.id === membership.accountId,
      );
      return {
        membershipId: membership.id,
        accountId: membership.accountId,
        fullName: account?.fullName ?? "Unknown",
        email: account?.email ?? "",
        role: membership.role,
        status: membership.status,
        joinedAt: membership.createdAt,
      };
    });
}

/** Adds the admin and staff details to a stored facility. */
function toFacility(record: FacilityRecord, database: MockDatabase): Facility {
  const members = getMembers(database, record.id);
  const admin = members.find((member) => member.role === "facility_admin");

  return {
    ...record,
    adminName: admin?.fullName ?? "Not assigned",
    adminEmail: admin?.email ?? "",
    staffCount: members.filter((member) => member.status === "active").length,
  };
}

/** The chosen modules, plus the core modules and any module they need (each listed once). */
function withCoreModules(modules: ModuleKey[]): ModuleKey[] {
  return withRequiredModules([...new Set([...CORE_MODULE_KEYS, ...modules])]);
}

function findPlan(database: MockDatabase, key: PlanKey) {
  const plan = database.plans.find((item) => item.key === key);
  if (!plan) {
    throw new Error("This plan could not be found.");
  }
  return plan;
}

/** Stops with a friendly error if the plan doesn't include all the modules. */
function checkModulesInPlan(
  database: MockDatabase,
  modules: ModuleKey[],
  planKey: PlanKey,
) {
  const plan = findPlan(database, planKey);
  const outside = getModulesOutsidePlan(modules, plan);
  if (outside.length > 0) {
    const names = getEnglishModuleNames(outside);
    throw new Error(
      `The facility's plan doesn't include: ${names}. Change the plan first.`,
    );
  }
}

/* ---------------- API functions ---------------- */

async function listFacilities(): Promise<Facility[]> {
  await fakeNetworkDelay();
  const database = readMockDb();

  return database.facilities
    .map((record) => toFacility(record, database))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
}

async function getFacility(facilityId: string): Promise<Facility> {
  await fakeNetworkDelay();
  const database = readMockDb();
  return toFacility(findFacility(database, facilityId), database);
}

/**
 * Registers a facility. The steps are kept separate on purpose:
 *   1. create the facility
 *   2. find or create the administrator's ACCOUNT
 *   3. link the account to the facility with a MEMBERSHIP (role: facility_admin)
 */
async function registerFacility(
  form: RegistrationForm,
  activate: boolean,
): Promise<RegistrationResult> {
  await fakeNetworkDelay(1000);
  const database = readMockDb();
  const { details, admin, configuration, plan } = form;
  const now = new Date();

  // Check the admin's account BEFORE saving anything.
  const adminEmail = (
    admin.mode === "existing"
      ? (admin.existingAccount?.email ?? "")
      : admin.email
  )
    .trim()
    .toLowerCase();
  let account = database.accounts.find((item) => item.email === adminEmail);

  if (admin.mode === "new" && account) {
    throw new Error(
      "An account with this email already exists. Go back and choose “Use an existing account”.",
    );
  }
  if (admin.mode === "existing" && !account) {
    throw new Error("The selected account no longer exists.");
  }

  const modules = withCoreModules(configuration.modules);
  checkModulesInPlan(database, modules, plan.plan);
  const { trialDays } = findPlan(database, plan.plan);

  // 1. The facility
  const facility: FacilityRecord = {
    id: createId("fac"),
    name: details.name.trim(),
    registrationNumber: details.registrationNumber.trim(),
    logoUrl: "",
    labAllowsSelfVerification: false,
    billing: {
      currency: currencyForCountry(details.country.trim()),
      paymentRule: "before_service",
      accountLimitPerVisit: 0,
    },
    type: details.type as FacilityType,
    phone: details.phone.trim(),
    email: details.email.trim().toLowerCase(),
    address: {
      street: details.street.trim(),
      city: details.city.trim(),
      region: details.region.trim(),
      country: details.country.trim(),
    },
    status: activate ? "active" : "pending",
    modules,
    departments: configuration.departments,
    subscription: {
      plan: plan.plan,
      deployment: plan.deployment,
      startedAt: now.toISOString(),
      // Trial: ends after the trial's days. Paid plan: the first payment is due today.
      endsAt: (plan.plan === "trial"
        ? addDays(now, trialDays)
        : now
      ).toISOString(),
      serverUrl: plan.deployment === "self_hosted" ? plan.serverUrl.trim() : "",
    },
    createdAt: now.toISOString(),
  };
  database.facilities.push(facility);
  addFacilityEvent(database, facility.id, "register", "Facility registered");

  // 2. The administrator's account (new accounts get a first password)
  let temporaryPassword: string | undefined;
  if (!account) {
    temporaryPassword = createTemporaryPassword();
    account = {
      id: createId("acc"),
      fullName: admin.fullName.trim(),
      email: adminEmail,
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: null,
      createdAt: now.toISOString(),
      password: temporaryPassword,
    };
    database.accounts.push(account);
  }

  // 3. The membership that makes this account the facility's admin
  database.memberships.push({
    id: createId("mem"),
    accountId: account.id,
    facilityId: facility.id,
    role: "facility_admin",
    status: "active",
    createdAt: now.toISOString(),
  });
  addFacilityEvent(
    database,
    facility.id,
    "admin_added",
    temporaryPassword
      ? `${account.fullName} added as facility administrator (new account)`
      : `${account.fullName} added as facility administrator (existing account)`,
  );

  if (activate) {
    addFacilityEvent(
      database,
      facility.id,
      "activate",
      STATUS_EVENTS.activate.message,
    );
  }

  writeMockDb(database);
  return {
    facility: toFacility(facility, database),
    isNewAccount: Boolean(temporaryPassword),
    temporaryPassword,
  };
}

async function changeFacilityStatus(
  facilityId: string,
  action: FacilityAction,
): Promise<Facility> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const record = findFacility(database, facilityId);

  // e.g. you can't "suspend" a facility that is still pending.
  if (!ACTIONS_BY_STATUS[record.status].includes(action)) {
    throw new Error("This change isn't possible for the facility right now.");
  }

  record.status = FACILITY_ACTIONS[action].nextStatus;
  addFacilityEvent(
    database,
    facilityId,
    action,
    STATUS_EVENTS[action].message,
    STATUS_EVENTS[action].severity,
  );
  writeMockDb(database);
  return toFacility(record, database);
}

async function updateFacilityConfiguration(
  facilityId: string,
  values: ConfigurationValues,
): Promise<Facility> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const record = findFacility(database, facilityId);

  if (record.status === "closed") {
    throw new Error("Restore this facility before changing its configuration.");
  }

  const modules = withCoreModules(values.modules);
  checkModulesInPlan(database, modules, record.subscription.plan);

  record.modules = modules;
  record.departments = values.departments;
  addFacilityEvent(
    database,
    facilityId,
    "configure",
    "Modules and departments updated",
  );
  writeMockDb(database);
  return toFacility(record, database);
}

/**
 * Deletes a closed facility for good, with its memberships.
 * The people's ACCOUNTS stay, because they may work at other facilities,
 * and the AUDIT LOG stays, because an audit trail is never deleted.
 */
async function deleteFacility(facilityId: string): Promise<void> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const record = findFacility(database, facilityId);

  if (record.status !== "closed") {
    throw new Error("Only closed (archived) facilities can be deleted.");
  }

  // Recorded first, while the facility's name can still be looked up.
  addFacilityEvent(
    database,
    facilityId,
    "delete",
    `Facility deleted permanently: ${record.name}`,
    "critical",
  );
  database.facilities = database.facilities.filter(
    (item) => item.id !== facilityId,
  );
  database.memberships = database.memberships.filter(
    (item) => item.facilityId !== facilityId,
  );
  writeMockDb(database);
}

async function getFacilityMembers(
  facilityId: string,
): Promise<FacilityMember[]> {
  await fakeNetworkDelay(400);
  return getMembers(readMockDb(), facilityId);
}

async function getFacilityActivity(facilityId: string): Promise<AuditEvent[]> {
  await fakeNetworkDelay(400);
  return readMockDb()
    .auditLog.filter((event) => event.facilityId === facilityId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
}

export const facilitiesMock = {
  listFacilities,
  getFacility,
  registerFacility,
  changeFacilityStatus,
  updateFacilityConfiguration,
  deleteFacility,
  getFacilityMembers,
  getFacilityActivity,
};
