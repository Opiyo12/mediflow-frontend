import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { GlobalUser } from "../types";
import { usersMock } from "./usersMock";

/*
  Server calls for the Global Users pages (super admin only).
  Uses the fake data (usersMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/** Every account on the platform, with the facilities each person works at. */
async function listUsers(): Promise<GlobalUser[]> {
  if (USE_MOCK_API) {
    return usersMock.listUsers();
  }
  return apiRequest<GlobalUser[]>("/users");
}

/** One account, with the facilities the person works (or worked) at. */
async function getUser(accountId: string): Promise<GlobalUser> {
  if (USE_MOCK_API) {
    return usersMock.getUser(accountId);
  }
  return apiRequest<GlobalUser>(`/users/${accountId}`);
}

/** Locks an account (no sign-in anywhere) or unlocks it. */
async function setUserLocked(
  accountId: string,
  isLocked: boolean,
): Promise<GlobalUser> {
  if (USE_MOCK_API) {
    return usersMock.setUserLocked(accountId, isLocked);
  }
  return apiRequest<GlobalUser>(`/users/${accountId}`, {
    method: "PATCH",
    body: { isLocked },
  });
}

/** Replaces the password with a temporary one, which the super admin passes on. */
async function resetUserPassword(
  accountId: string,
): Promise<{ temporaryPassword: string }> {
  if (USE_MOCK_API) {
    return usersMock.resetUserPassword(accountId);
  }
  return apiRequest<{ temporaryPassword: string }>(
    `/users/${accountId}/reset-password`,
    { method: "POST" },
  );
}

export const usersApi = {
  listUsers,
  getUser,
  setUserLocked,
  resetUserPassword,
};
