import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { formatTimeAgo } from "@/lib/format";
import type { GlobalUser } from "../types";
import { getUserStatus, getUserUrl } from "../utils/userStatus";
import { UserStatusBadge } from "./UserStatusBadge";

/** How many workplaces to list in a row before "+2 more". */
const VISIBLE_WORKPLACES = 2;

/** A table of people. Each row opens the person's details page. */
export function UsersTable({ users }: { users: GlobalUser[] }) {
  const { t, language } = useTranslation();
  const columns = [
    t("users.col.user"),
    t("users.col.worksAt"),
    t("users.col.status"),
    t("users.col.lastSignIn"),
  ];

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-5 py-3 whitespace-nowrap"
              >
                {column}
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">
                {t("common.open", { name: "" }).trim()}
              </span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {users.map((user) => {
            // Only the facilities where they still work are listed here.
            const workplaces = user.workplaces.filter(
              (workplace) => workplace.status === "active",
            );
            const hiddenCount = workplaces.length - VISIBLE_WORKPLACES;

            return (
              <tr key={user.id} className="group transition hover:bg-muted/50">
                <td className="min-w-64 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.fullName} />
                    <div className="min-w-0">
                      <Link
                        to={getUserUrl(user.id)}
                        className="font-medium text-fg hover:text-primary"
                      >
                        {user.fullName}
                      </Link>
                      <p className="truncate text-xs text-fg-muted">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="min-w-56 px-5 py-4">
                  {user.isSuperAdmin ? (
                    <Badge tone="info">{t("users.mediflowTeam")}</Badge>
                  ) : workplaces.length === 0 ? (
                    <span className="text-fg-subtle">
                      {t("users.noFacility")}
                    </span>
                  ) : (
                    <ul className="space-y-1">
                      {workplaces
                        .slice(0, VISIBLE_WORKPLACES)
                        .map((workplace) => (
                          <li key={workplace.membershipId}>
                            <span className="text-fg">
                              {workplace.facilityName}
                            </span>
                            <span className="text-fg-muted">
                              {" · "}
                              {t(`role.${workplace.role}`)}
                            </span>
                          </li>
                        ))}
                      {hiddenCount > 0 && (
                        <li className="text-xs text-fg-subtle">
                          {t("users.moreFacilities", { count: hiddenCount })}
                        </li>
                      )}
                    </ul>
                  )}
                </td>

                <td className="px-5 py-4">
                  <UserStatusBadge status={getUserStatus(user)} />
                </td>

                <td className="px-5 py-4 whitespace-nowrap text-fg-muted">
                  {user.lastSignInAt
                    ? formatTimeAgo(user.lastSignInAt, language)
                    : t("common.never")}
                </td>

                <td className="pr-4">
                  <Link
                    to={getUserUrl(user.id)}
                    aria-label={t("common.open", { name: user.fullName })}
                    className="flex size-8 items-center justify-center rounded-lg text-fg-subtle transition group-hover:translate-x-0.5 group-hover:text-primary"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
