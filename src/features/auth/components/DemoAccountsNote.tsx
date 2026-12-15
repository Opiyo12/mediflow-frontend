import { DEMO_PASSWORD, SEED_DATA } from "@/mocks/seedData";
import { ROLE_LABELS } from "../constants";

/** Lists the demo accounts on the login page. Shown only while the mock API is on. */
export function DemoAccountsNote() {
  function getFacilityName(facilityId: string | null) {
    const facility = SEED_DATA.facilities.find(
      (item) => item.id === facilityId,
    );
    return facility?.name ?? "All facilities";
  }

  return (
    <details className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium text-slate-700">
        Demo accounts (mock API)
      </summary>

      <p className="mt-2 text-slate-500">
        Password for all:{" "}
        <code className="font-mono text-slate-800">{DEMO_PASSWORD}</code>
      </p>

      <ul className="mt-3 space-y-2">
        {SEED_DATA.users.map((user) => (
          <li key={user.id}>
            <p className="font-mono text-xs text-slate-800">{user.email}</p>
            <p className="text-xs text-slate-400">
              {ROLE_LABELS[user.role]} · {getFacilityName(user.facilityId)}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
