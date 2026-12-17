import { Building2, Lock, UserCheck, Users } from "lucide-react";
import { StatCard } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { GlobalUser } from "../types";
import { getUserStatus } from "../utils/userStatus";

/** The four headline numbers at the top of Global Users. */
export function UserStats({ users }: { users: GlobalUser[] }) {
  const { t } = useTranslation();

  const activeCount = users.filter(
    (user) => getUserStatus(user) === "active",
  ).length;
  const lockedCount = users.filter((user) => user.isLocked).length;
  // People who currently work at 2 or more facilities (whatever those facilities' status).
  const multiCount = users.filter(
    (user) =>
      user.workplaces.filter((workplace) => workplace.status === "active")
        .length >= 2,
  ).length;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={t("users.stats.total")}
        value={users.length}
        hint={t("users.stats.totalHint")}
        icon={Users}
      />
      <StatCard
        label={t("users.stats.active")}
        value={activeCount}
        hint={t("users.stats.activeHint")}
        icon={UserCheck}
        tone="success"
      />
      <StatCard
        label={t("users.stats.locked")}
        value={lockedCount}
        hint={t("users.stats.lockedHint")}
        icon={Lock}
        tone="danger"
      />
      <StatCard
        label={t("users.stats.multi")}
        value={multiCount}
        hint={t("users.stats.multiHint")}
        icon={Building2}
        tone="neutral"
      />
    </div>
  );
}
