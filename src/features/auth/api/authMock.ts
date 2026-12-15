import { fakeNetworkDelay, readMockDb } from "@/mocks/mockDb";
import type { LoginCredentials, Session } from "../types";

/*
  FAKE version of the auth API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in authApi.ts,
  so the rest of the app can't tell the difference.
*/

async function login(credentials: LoginCredentials): Promise<Session> {
  await fakeNetworkDelay(800);

  const database = readMockDb();
  const email = credentials.email.trim().toLowerCase();
  const account = database.users.find((user) => user.email === email);

  // Same message for "unknown email" and "wrong password", so nobody
  // can use the login form to discover which emails have accounts.
  if (!account || account.password !== credentials.password) {
    throw new Error("Incorrect email or password.");
  }

  const facility = database.facilities.find(
    (item) => item.id === account.facilityId,
  );

  if (facility?.status === "suspended") {
    throw new Error(
      `${facility.name} is currently suspended. Please contact MediFlow support.`,
    );
  }

  return {
    user: {
      id: account.id,
      fullName: account.fullName,
      email: account.email,
      role: account.role,
      facility: facility ? { id: facility.id, name: facility.name } : null,
    },
    token: `demo-token-${account.id}`,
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
