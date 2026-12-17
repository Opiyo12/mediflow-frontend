import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { AccountSummary } from "../types";
import { accountsMock } from "./accountsMock";

/*
  Server calls for platform-wide user accounts.
  Uses the fake data (accountsMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/** Finds the account that uses this email. Returns `null` if there is none. */
async function findAccountByEmail(
  email: string,
): Promise<AccountSummary | null> {
  if (USE_MOCK_API) {
    return accountsMock.findAccountByEmail(email);
  }
  const query = new URLSearchParams({ email: email.trim() });
  return apiRequest<AccountSummary | null>(`/accounts?${query}`);
}

export const accountsApi = {
  findAccountByEmail,
};
