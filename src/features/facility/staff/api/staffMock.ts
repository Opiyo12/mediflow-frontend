import { FACILITY_ROLES } from "@/features/auth/constants";
import type { FacilityRole } from "@/features/auth/types";
import { recordEvent } from "@/mocks/auditLog";
import { requirePermission } from "@/mocks/callerWorkplace";
import {
  createId,
  createTemporaryPassword,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
import type {
  AddStaffResult,
  NewStaffValues,
  StaffList,
  StaffMember,
} from "../types";
import {
  canManageMember,
  countActive,
  getAssignableRoles,
  isAtStaffLimit,
} from "../utils/staffRules";

/*
  FAKE version of the staff API, used while VITE_USE_MOCK_API=true.
  Every function first checks who is calling and what their role allows
  (requirePermission), then applies the rules in staffRules.ts.
  Messages are in English, like a real server's.
*/

/* ---------------- Helpers ---------------- */

function getMembers(database: MockDatabase, facilityId: string): StaffMember[] {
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
        lastSignInAt: account?.lastSignInAt ?? null,
      };
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

function limitMessage(staffLimit: number | null) {
  return `Your plan allows up to ${staffLimit} active staff accounts. Deactivate someone, or ask MediFlow for a bigger plan.`;
}

/** Finds a member of the caller's facility that the caller is allowed to change. */
function findManageableMember(
  database: MockDatabase,
  workplace: ReturnType<typeof requirePermission>,
  membershipId: string,
) {
  const membership = database.memberships.find(
    (item) =>
      item.id === membershipId && item.facilityId === workplace.facility.id,
  );
  const member = getMembers(database, workplace.facility.id).find(
    (item) => item.membershipId === membershipId,
  );
  if (!membership || !member) {
    throw new Error("This person is not on your staff list.");
  }
  if (
    !canManageMember(member, workplace.account.id, workplace.role.hasFullAccess)
  ) {
    throw new Error("You can't change this person.");
  }
  return { membership, member };
}

/** Stops when the change would leave the facility without an active admin. */
function keepOneAdmin(
  database: MockDatabase,
  facilityId: string,
  membershipId: string,
) {
  const otherAdmins = database.memberships.filter(
    (item) =>
      item.facilityId === facilityId &&
      item.id !== membershipId &&
      item.role === "facility_admin" &&
      item.status === "active",
  );
  if (otherAdmins.length === 0) {
    throw new Error("A facility needs at least one active Facility Admin.");
  }
}

/* ---------------- API ---------------- */

async function listStaff(): Promise<StaffList> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, plan } = requirePermission(database, "staff.view");
  return {
    members: getMembers(database, facility.id),
    staffLimit: plan.staffLimit,
  };
}

async function addStaff(values: NewStaffValues): Promise<AddStaffResult> {
  await fakeNetworkDelay(700);
  const database = readMockDb();
  const workplace = requirePermission(database, "staff.create");
  const { facility, plan } = workplace;

  const role = values.role as FacilityRole;
  const allowedRoles = getAssignableRoles(
    FACILITY_ROLES,
    workplace.role.hasFullAccess,
  );
  if (!allowedRoles.includes(role)) {
    throw new Error("You can't give this role.");
  }

  const members = getMembers(database, facility.id);
  if (isAtStaffLimit(countActive(members), plan.staffLimit)) {
    throw new Error(limitMessage(plan.staffLimit));
  }

  // One account per person on the whole platform: reuse it if the email is known.
  const email = values.email.trim().toLowerCase();
  let account = database.accounts.find((item) => item.email === email);
  let temporaryPassword: string | null = null;

  if (account) {
    if (account.isSuperAdmin) {
      throw new Error("This email belongs to a MediFlow administrator.");
    }
    const existing = database.memberships.find(
      (item) =>
        item.accountId === account?.id && item.facilityId === facility.id,
    );
    if (existing?.status === "active") {
      throw new Error(`${account.fullName} already works here.`);
    }
    if (existing) {
      throw new Error(
        `${account.fullName} is on your list as inactive. Reactivate them instead.`,
      );
    }
  } else {
    temporaryPassword = createTemporaryPassword();
    account = {
      id: createId("acc"),
      fullName: values.fullName.trim(),
      email,
      password: temporaryPassword,
      isSuperAdmin: false,
      isLocked: false,
      lastSignInAt: null,
      createdAt: new Date().toISOString(),
    };
    database.accounts.push(account);
  }

  const membership = {
    id: createId("mem"),
    accountId: account.id,
    facilityId: facility.id,
    role,
    status: "active" as const,
    createdAt: new Date().toISOString(),
  };
  database.memberships.push(membership);

  recordEvent(database, {
    category: "user",
    action: "staff.add",
    message: `${account.fullName} added as ${role.replace("_", " ")}${temporaryPassword ? " (new account)" : ""}`,
    facilityId: facility.id,
  });
  writeMockDb(database);

  const member = getMembers(database, facility.id).find(
    (item) => item.membershipId === membership.id,
  ) as StaffMember;
  return { member, temporaryPassword };
}

async function changeRole(
  membershipId: string,
  role: FacilityRole,
): Promise<void> {
  await fakeNetworkDelay(500);
  const database = readMockDb();
  const workplace = requirePermission(database, "staff.edit");
  const { membership, member } = findManageableMember(
    database,
    workplace,
    membershipId,
  );

  if (
    !getAssignableRoles(FACILITY_ROLES, workplace.role.hasFullAccess).includes(
      role,
    )
  ) {
    throw new Error("You can't give this role.");
  }
  if (membership.role === "facility_admin" && role !== "facility_admin") {
    keepOneAdmin(database, workplace.facility.id, membershipId);
  }

  const oldRole = membership.role;
  membership.role = role;
  recordEvent(database, {
    category: "user",
    action: "staff.role_change",
    message: `${member.fullName}: role changed from ${oldRole.replace("_", " ")} to ${role.replace("_", " ")}`,
    facilityId: workplace.facility.id,
  });
  writeMockDb(database);
}

async function setStaffStatus(
  membershipId: string,
  status: "active" | "inactive",
): Promise<void> {
  await fakeNetworkDelay(500);
  const database = readMockDb();
  // Deactivating removes someone; reactivating changes them back.
  const workplace = requirePermission(
    database,
    status === "inactive" ? "staff.delete" : "staff.edit",
  );
  const { membership, member } = findManageableMember(
    database,
    workplace,
    membershipId,
  );

  if (status === "inactive" && membership.role === "facility_admin") {
    keepOneAdmin(database, workplace.facility.id, membershipId);
  }
  if (status === "active") {
    const members = getMembers(database, workplace.facility.id);
    if (isAtStaffLimit(countActive(members), workplace.plan.staffLimit)) {
      throw new Error(limitMessage(workplace.plan.staffLimit));
    }
  }

  membership.status = status;
  recordEvent(database, {
    category: "user",
    action: status === "inactive" ? "staff.deactivate" : "staff.reactivate",
    message:
      status === "inactive"
        ? `${member.fullName} deactivated (no longer works here)`
        : `${member.fullName} reactivated`,
    severity: status === "inactive" ? "warning" : "info",
    facilityId: workplace.facility.id,
  });
  writeMockDb(database);
}

export const staffMock = {
  listStaff,
  addStaff,
  changeRole,
  setStaffStatus,
};
