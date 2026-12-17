import { DEMO_PASSWORD, SEED_DATA } from "@/mocks/seedData";
import { ROLE_LABELS } from "../constants";

/** Short text like "Facility admin · Riverside General Hospital" for one demo account. */
function describeAccount(accountId: string, isSuperAdmin: boolean): string {
  if (isSuperAdmin) {
    return "Super admin · All facilities";
  }

  return SEED_DATA.memberships
    .filter((membership) => membership.accountId === accountId)
    .map((membership) => {
      const facility = SEED_DATA.facilities.find(
        (item) => item.id === membership.facilityId,
      );
      return `${ROLE_LABELS[membership.role]} · ${facility?.name}`;
    })
    .join(" / ");
}

/** Lists the demo accounts on the login page. Shown only while the mock API is on. */
export function DemoAccountsNote() {
  return (
    <details className="mt-8 rounded-lg border border-dashed border-line bg-surface px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium text-fg">
        Demo accounts (mock API)
      </summary>

      <p className="mt-2 text-fg-muted">
        Password for all:{" "}
        <code className="font-mono text-fg">{DEMO_PASSWORD}</code>
      </p>

      <ul className="mt-3 space-y-2">
        {SEED_DATA.accounts.map((account) => (
          <li key={account.id}>
            <p className="font-mono text-xs text-fg">{account.email}</p>
            <p className="text-xs text-fg-subtle">
              {describeAccount(account.id, account.isSuperAdmin)}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
