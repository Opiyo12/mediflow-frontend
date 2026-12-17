import { recordEvent } from "@/mocks/auditLog";
import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase, RoleRecord } from "@/mocks/mockDb";
import type { NewRoleValues, Role, RoleChanges } from "../types";

/*
  FAKE version of the roles API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in rolesApi.ts.
*/

/** Adds the live staff count to a stored role. */
function toRole(database: MockDatabase, record: RoleRecord): Role {
  const staffCount = database.memberships.filter(
    (membership) =>
      membership.role === record.id && membership.status === "active",
  ).length;
  return { ...record, staffCount };
}

/** Finds a stored role, or stops with a friendly error. */
function findRole(database: MockDatabase, roleId: string): RoleRecord {
  const record = database.roles.find((role) => role.id === roleId);
  if (!record) {
    throw new Error("This role no longer exists. Refresh the page.");
  }
  return record;
}

/** Role names must be filled in and different from the other roles. */
function checkName(database: MockDatabase, name: string, roleId?: string) {
  const cleanName = name.trim();
  if (!cleanName) {
    throw new Error("Enter a name for the role.");
  }
  const isTaken = database.roles.some(
    (role) =>
      role.id !== roleId && role.name.toLowerCase() === cleanName.toLowerCase(),
  );
  if (isTaken) {
    throw new Error(`There is already a role called "${cleanName}".`);
  }
  return cleanName;
}

async function listRoles(): Promise<Role[]> {
  await fakeNetworkDelay();
  const database = readMockDb();
  return database.roles.map((record) => toRole(database, record));
}

async function createRole(values: NewRoleValues): Promise<Role> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const name = checkName(database, values.name);
  const copyFrom = values.copyFromRoleId
    ? findRole(database, values.copyFromRoleId)
    : null;

  const record: RoleRecord = {
    id: createId("role"),
    name,
    description: values.description.trim(),
    isBuiltIn: false,
    // A copy of Facility Admin gets every permission, but can still be edited.
    hasFullAccess: false,
    permissions: copyFrom ? [...copyFrom.permissions] : [],
    updatedAt: new Date().toISOString(),
  };
  database.roles.push(record);
  recordEvent(database, {
    category: "role",
    action: "role.create",
    message: copyFrom
      ? `Role created: ${name} (copied from ${copyFrom.name})`
      : `Role created: ${name}`,
  });
  writeMockDb(database);
  return toRole(database, record);
}

async function updateRole(roleId: string, changes: RoleChanges): Promise<Role> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const record = findRole(database, roleId);

  if (record.hasFullAccess) {
    throw new Error(`${record.name} always has full access.`);
  }
  // Built-in roles keep their name and description; only their permissions change.
  if (!record.isBuiltIn) {
    record.name = checkName(database, changes.name, roleId);
    record.description = changes.description.trim();
  }
  const added = changes.permissions.filter(
    (permission) => !record.permissions.includes(permission),
  );
  const removed = record.permissions.filter(
    (permission) => !changes.permissions.includes(permission),
  );
  record.permissions = changes.permissions;
  record.updatedAt = new Date().toISOString();
  recordEvent(database, {
    category: "role",
    action: "role.update",
    message: `Permissions of ${record.name} updated: ${added.length} added, ${removed.length} removed`,
  });
  writeMockDb(database);
  return toRole(database, record);
}

async function deleteRole(roleId: string): Promise<void> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const role = toRole(database, findRole(database, roleId));

  if (role.isBuiltIn) {
    throw new Error("Built-in roles can't be deleted.");
  }
  if (role.staffCount > 0) {
    throw new Error(
      "Staff still have this role. Give them another role first.",
    );
  }
  database.roles = database.roles.filter((item) => item.id !== roleId);
  recordEvent(database, {
    category: "role",
    action: "role.delete",
    message: `Role deleted: ${role.name}`,
    severity: "critical",
  });
  writeMockDb(database);
}

export const rolesMock = { listRoles, createRole, updateRole, deleteRole };
