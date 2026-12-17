import { useState } from "react";
import { Search, UserX } from "lucide-react";
import {
  Alert,
  Card,
  EmptyState,
  FilterTabs,
  LoadingState,
  PageHeader,
  Select,
  TextField,
} from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { usersApi } from "../api/usersApi";
import { UserStats } from "../components/UserStats";
import { UsersTable } from "../components/UsersTable";
import type { GlobalUser, UserStatus } from "../types";
import { getUserStatus } from "../utils/userStatus";

type StatusFilter = "all" | UserStatus;

/** Does the person match the chosen status, facility and search text? */
function matches(
  user: GlobalUser,
  status: StatusFilter,
  facilityId: string,
  search: string,
) {
  const text = `${user.fullName} ${user.email}`.toLowerCase();
  const matchesSearch = text.includes(search.trim().toLowerCase());
  const matchesStatus = status === "all" || getUserStatus(user) === status;
  const matchesFacility =
    facilityId === "" ||
    user.workplaces.some(
      (workplace) =>
        workplace.facilityId === facilityId && workplace.status === "active",
    );
  return matchesSearch && matchesStatus && matchesFacility;
}

/** Super admin: everyone with a MediFlow account, across all facilities. */
export function GlobalUsersPage() {
  const { t } = useTranslation();
  const { data: users, isLoading, error } = useApiData(usersApi.listUsers);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [facilityId, setFacilityId] = useState("");
  const [search, setSearch] = useState("");

  if (isLoading && !users) {
    return <LoadingState label={t("users.loading")} />;
  }
  if (error || !users) {
    return <Alert variant="error">{error}</Alert>;
  }

  const visibleUsers = users.filter((user) =>
    matches(user, status, facilityId, search),
  );

  // Every facility that appears in someone's workplaces, for the facility filter.
  const facilityOptions = [
    ...new Map(
      users
        .flatMap((user) => user.workplaces)
        .map((workplace) => [workplace.facilityId, workplace.facilityName]),
    ),
  ]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));

  function countUsers(statusFilter: StatusFilter) {
    return users?.filter((user) => matches(user, statusFilter, "", "")).length;
  }

  return (
    <>
      <title>{`${t("users.title")} | MediFlow`}</title>
      <PageHeader
        title={t("users.title")}
        description={t("users.description")}
      />

      <div className="space-y-6">
        <UserStats users={users} />

        <Card padded={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
            <FilterTabs
              label={t("users.filterLabel")}
              value={status}
              onChange={setStatus}
              tabs={[
                {
                  value: "all",
                  label: t("users.filter.all"),
                  count: countUsers("all"),
                },
                {
                  value: "active",
                  label: t("userStatus.active"),
                  count: countUsers("active"),
                },
                {
                  value: "locked",
                  label: t("userStatus.locked"),
                  count: countUsers("locked"),
                },
                {
                  value: "no_access",
                  label: t("userStatus.no_access"),
                  count: countUsers("no_access"),
                },
              ]}
            />

            <div className="flex w-full flex-wrap gap-3 sm:w-auto">
              <Select
                id="user-facility"
                label={t("users.facilityFilter")}
                hideLabel
                value={facilityId}
                onChange={(event) => setFacilityId(event.target.value)}
                options={[
                  { value: "", label: t("users.allFacilities") },
                  ...facilityOptions,
                ]}
                className="w-full sm:w-56"
              />
              <TextField
                id="user-search"
                label={t("users.search")}
                hideLabel
                type="search"
                placeholder={t("users.search")}
                icon={Search}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full sm:w-64"
              />
            </div>
          </div>

          {visibleUsers.length === 0 ? (
            <EmptyState
              icon={UserX}
              title={t("users.empty.title")}
              description={t("users.empty.description")}
            />
          ) : (
            <UsersTable users={visibleUsers} />
          )}
        </Card>
      </div>
    </>
  );
}
