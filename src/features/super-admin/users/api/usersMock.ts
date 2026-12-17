import { loadSession } from "@/features/auth";
import { recordEvent } from "@/mocks/auditLog";
import {
  createTemporaryPassword,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { AccountRecord, MockDatabase } from "@/mocks/mockDb";
import type { GlobalUser, Workplace } from "../types";

/*
  FAKE version of the Global Users API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in usersApi.ts.
*/

/** The facilities a person works at (current ones first), from their memberships. */
function getWorkplaces(database: MockDatabase, accountId: string): Workplace[] {
  return database.memberships
    .filter((membership) => membership.accountId === accountId)
    .map((membership) => {
      const facility = database.facilities.find(
        (item) => item.id === membership.facilityId,
      );
      return {
        membershipId: membership.id,
        facilityId: membership.facilityId,
        facilityName: facility?.name ?? "Deleted facility",
        facilityStatus: facility?.status ?? "closed",
        role: membership.role,
        status: membership.status,
        since: membership.createdAt,
      };
    })
    .sort((a, b) =>
      a.status === b.status ? 0 : a.status === "active" ? -1 : 1,
    );
}

/** A stored account as the page sees it: no password, plus its workplaces. */
function toGlobalUser(
  database: MockDatabase,
  account: AccountRecord,
): GlobalUser {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    isSuperAdmin: account.isSuperAdmin,
    isLocked: account.isLocked,
    lastSignInAt: account.lastSignInAt,
    createdAt: account.createdAt,
    workplaces: getWorkplaces(database, account.id),
  };
}

/** Finds a stored account, or stops with a friendly error. */
function findAccount(database: MockDatabase, accountId: string) {
  const account = database.accounts.find((item) => item.id === accountId);
  if (!account) {
    throw new Error("This account no longer exists.");
  }
  return account;
}

async function listUsers(): Promise<GlobalUser[]> {
  await fakeNetworkDelay();
  const database = readMockDb();
  return database.accounts
    .map((account) => toGlobalUser(database, account))
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

async function getUser(accountId: string): Promise<GlobalUser> {
  await fakeNetworkDelay();
  const database = readMockDb();
  return toGlobalUser(database, findAccount(database, accountId));
}

async function setUserLocked(
  accountId: string,
  isLocked: boolean,
): Promise<GlobalUser> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const account = findAccount(database, accountId);

  // Locking yourself out would leave nobody able to unlock you.
  if (isLocked && account.id === loadSession()?.user.id) {
    throw new Error("You can't lock your own account.");
  }
  account.isLocked = isLocked;
  recordEvent(database, {
    category: "user",
    action: isLocked ? "user.lock" : "user.unlock",
    message: `Account ${isLocked ? "locked" : "unlocked"}: ${account.fullName} (${account.email})`,
    severity: isLocked ? "warning" : "info",
  });
  writeMockDb(database);
  return toGlobalUser(database, account);
}

async function resetUserPassword(
  accountId: string,
): Promise<{ temporaryPassword: string }> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const account = findAccount(database, accountId);

  // A real server would also sign the person out everywhere and email them.
  const temporaryPassword = createTemporaryPassword();
  account.password = temporaryPassword;
  recordEvent(database, {
    category: "user",
    action: "user.reset_password",
    message: `Password reset: ${account.fullName} (${account.email})`,
    severity: "warning",
  });
  writeMockDb(database);
  return { temporaryPassword };
}

export const usersMock = {
  listUsers,
  getUser,
  setUserLocked,
  resetUserPassword,
};
