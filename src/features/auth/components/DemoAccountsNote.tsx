import { useTranslation } from "@/i18n";
import type { Translate } from "@/i18n";
import { DEMO_PASSWORD, SEED_DATA } from "@/mocks/seedData";

/** Short text like "Facility Admin · Riverside General Hospital" for one demo account. */
function describeAccount(
  accountId: string,
  isSuperAdmin: boolean,
  t: Translate,
): string {
  if (isSuperAdmin) {
    return t("login.demo.superAdmin");
  }

  return SEED_DATA.memberships
    .filter((membership) => membership.accountId === accountId)
    .map((membership) => {
      const facility = SEED_DATA.facilities.find(
        (item) => item.id === membership.facilityId,
      );
      return `${t(`role.${membership.role}`)} · ${facility?.name}`;
    })
    .join(" / ");
}

/** Lists the demo accounts on the login page. Shown only while the mock API is on. */
export function DemoAccountsNote() {
  const { t } = useTranslation();

  return (
    <details className="mt-8 rounded-lg border border-dashed border-line bg-surface px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium text-fg">
        {t("login.demo.title")}
      </summary>

      <p className="mt-2 text-fg-muted">
        {t("login.demo.password")}{" "}
        <code className="font-mono text-fg">{DEMO_PASSWORD}</code>
      </p>

      <ul className="mt-3 space-y-2">
        {SEED_DATA.accounts.map((account) => (
          <li key={account.id}>
            <p className="font-mono text-xs text-fg">{account.email}</p>
            <p className="text-xs text-fg-subtle">
              {describeAccount(account.id, account.isSuperAdmin, t)}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
