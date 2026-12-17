import { recordEvent } from "@/mocks/auditLog";
import { fakeNetworkDelay, readMockDb, writeMockDb } from "@/mocks/mockDb";
import type {
  AccountRecord,
  FacilityRecord,
  MockDatabase,
} from "@/mocks/mockDb";
import type { LoginCredentials, Session } from "../types";

/*
  FAKE version of the auth API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in authApi.ts,
  so the rest of the app can't tell the difference.

  Signing in works in three steps:
    1. Find the account, check the password, and check it isn't locked.
    2. Super admins go straight in (they are not tied to a facility).
    3. Everyone else needs an active membership at a facility that is active.
*/

/** Why staff of a non-active facility can't sign in. */
function getBlockedMessage(facility: FacilityRecord): string {
  switch (facility.status) {
    case "pending":
      return `${facility.name} hasn't been activated yet. You can sign in once MediFlow activates it.`;
    case "suspended":
      return `${facility.name} is currently suspended. Please contact MediFlow support.`;
    default:
      return `${facility.name} has been closed. Please contact MediFlow support.`;
  }
}

/** Remembers when the account last signed in (shown on Global Users), and logs it. */
function recordSignIn(
  database: MockDatabase,
  account: AccountRecord,
  facilityId: string | null,
) {
  account.lastSignInAt = new Date().toISOString();
  recordEvent(database, {
    category: "security",
    action: "auth.sign_in",
    message: "Signed in",
    facilityId,
    actor: { name: account.fullName, email: account.email },
  });
  writeMockDb(database);
}

/**
 * Logs a sign-in that was refused, then stops with the message for the user.
 * Failed sign-ins are warnings: many of them can mean someone is guessing passwords.
 */
function refuseSignIn(
  database: MockDatabase,
  email: string,
  reason: string,
  userMessage: string,
  facilityId: string | null = null,
): never {
  const account = database.accounts.find((item) => item.email === email);
  recordEvent(database, {
    category: "security",
    action: "auth.sign_in_failed",
    message: `Sign-in refused: ${reason}`,
    severity: "warning",
    facilityId,
    actor: { name: account?.fullName ?? "Unknown person", email },
  });
  writeMockDb(database);
  throw new Error(userMessage);
}

async function login(credentials: LoginCredentials): Promise<Session> {
  await fakeNetworkDelay(800);

  const database = readMockDb();
  const email = credentials.email.trim().toLowerCase();
  const account = database.accounts.find((item) => item.email === email);

  // 1. Same message for "unknown email" and "wrong password", so nobody
  //    can use the login form to discover which emails have accounts.
  if (!account || account.password !== credentials.password) {
    refuseSignIn(
      database,
      email,
      account ? "wrong password" : "unknown email",
      "Incorrect email or password.",
    );
  }

  // A locked account can't sign in anywhere (the password was right, so it's safe to say why).
  if (account.isLocked) {
    refuseSignIn(
      database,
      email,
      "account locked",
      "Your account is locked. Please contact MediFlow support.",
    );
  }

  const token = `demo-token-${account.id}`;
  const userBase = {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
  };

  // 2. Super admin
  if (account.isSuperAdmin) {
    recordSignIn(database, account, null);
    return {
      user: { ...userBase, role: "super_admin", facility: null },
      token,
    };
  }

  // 3. Facility staff: look at the facilities this account works at.
  const workplaces = database.memberships
    .filter((item) => item.accountId === account.id && item.status === "active")
    .map((membership) => ({
      membership,
      facility: database.facilities.find(
        (item) => item.id === membership.facilityId,
      ),
    }));

  if (workplaces.length === 0 || !workplaces[0].facility) {
    refuseSignIn(
      database,
      email,
      "not linked to any facility",
      "Your account is not linked to any facility. Please contact your facility administrator.",
    );
  }

  // Prefer a workplace whose facility is active.
  const activeWorkplace = workplaces.find(
    (item) => item.facility?.status === "active",
  );

  if (!activeWorkplace?.facility) {
    const blockedFacility = workplaces[0].facility;
    refuseSignIn(
      database,
      email,
      `facility is ${blockedFacility.status}`,
      getBlockedMessage(blockedFacility),
      blockedFacility.id,
    );
  }

  recordSignIn(database, account, activeWorkplace.facility.id);
  return {
    user: {
      ...userBase,
      role: activeWorkplace.membership.role,
      facility: {
        id: activeWorkplace.facility.id,
        name: activeWorkplace.facility.name,
      },
    },
    token,
  };
}

async function requestPasswordReset(email: string): Promise<void> {
  await fakeNetworkDelay(800);
  console.info(`[mock] Password reset requested for ${email}`);
}

export const authMock = {
  login,
  requestPasswordReset,
};
