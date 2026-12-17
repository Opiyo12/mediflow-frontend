import { fakeNetworkDelay, readMockDb } from "@/mocks/mockDb";
import type { AccountSummary } from "../types";

/* FAKE version of the accounts API, used while VITE_USE_MOCK_API=true. */

async function findAccountByEmail(
  email: string,
): Promise<AccountSummary | null> {
  await fakeNetworkDelay(500);
  const wantedEmail = email.trim().toLowerCase();
  const account = readMockDb().accounts.find(
    (item) => item.email === wantedEmail,
  );

  if (!account) {
    return null;
  }
  return { id: account.id, fullName: account.fullName, email: account.email };
}

export const accountsMock = {
  findAccountByEmail,
};
