import { useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FilterTabs,
  LoadingState,
  PageHeader,
  Select,
  TextField,
} from "@/components/ui";
import { FACILITY_ROLES, useAuth } from "@/features/auth";
import type { FacilityRole } from "@/features/auth";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { staffApi } from "../api/staffApi";
import { AddStaffDialog } from "../components/AddStaffDialog";
import { ChangeRoleDialog } from "../components/ChangeRoleDialog";
import { StaffLimitCard } from "../components/StaffLimitCard";
import { StaffTable } from "../components/StaffTable";
import type { StaffAction } from "../components/StaffTable";
import type { StaffMember } from "../types";
import { filterStaff } from "../utils/filterStaff";
import type { StaffStatusFilter } from "../utils/filterStaff";
import {
  canManageMember,
  countActive,
  getAssignableRoles,
  isAtStaffLimit,
} from "../utils/staffRules";

/**
 * Staff management for the Facility Admin: add people, give them a role,
 * and deactivate them when they leave. The plan limits how many can be active.
 */
export function StaffPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { workspace, can, reload: reloadWorkspace } = useWorkspace();
  const { data, isLoading, error, reload } = useApiData(staffApi.listStaff);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StaffStatusFilter>("active");
  const [role, setRole] = useState<FacilityRole | "">("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState<StaffMember | null>(null);
  const [statusTarget, setStatusTarget] = useState<{
    member: StaffMember;
    action: "deactivate" | "reactivate";
  } | null>(null);
  const [statusError, setStatusError] = useState("");
  const [isChanging, setIsChanging] = useState(false);
  const [message, setMessage] = useState("");

  const hasFullAccess = workspace.role.hasFullAccess;
  const assignableRoles = getAssignableRoles(FACILITY_ROLES, hasFullAccess);
  const planName = t(`plan.${workspace.facility.plan.key}.name`);

  /** After any change: reload the list and the workspace (its staff count). */
  function refresh(doneMessage = "") {
    reload();
    reloadWorkspace();
    setMessage(doneMessage);
  }

  if (isLoading && !data) {
    return <LoadingState label={t("staff.loading")} />;
  }
  if (error || !data) {
    return <Alert variant="error">{error}</Alert>;
  }

  const activeCount = countActive(data.members);
  const isFull = isAtStaffLimit(activeCount, data.staffLimit);
  const visible = filterStaff(data.members, { search, status, role });

  function getActions(member: StaffMember): StaffAction[] {
    if (!canManageMember(member, user?.id ?? "", hasFullAccess)) return [];
    if (member.status === "inactive") {
      return can("staff.edit") && !isFull ? ["reactivate"] : [];
    }
    const actions: StaffAction[] = [];
    if (can("staff.edit")) actions.push("changeRole");
    if (can("staff.delete")) actions.push("deactivate");
    return actions;
  }

  function startAction(member: StaffMember, action: StaffAction) {
    setMessage("");
    if (action === "changeRole") {
      setRoleTarget(member);
    } else {
      setStatusError("");
      setStatusTarget({ member, action });
    }
  }

  async function confirmStatus() {
    if (!statusTarget) return;
    const { member, action } = statusTarget;
    setIsChanging(true);
    setStatusError("");
    try {
      await staffApi.setStaffStatus(
        member.membershipId,
        action === "deactivate" ? "inactive" : "active",
      );
      setStatusTarget(null);
      refresh(t(`staff.${action}.done`, { name: member.fullName }));
    } catch (changeError) {
      setStatusError(getErrorMessage(changeError));
    } finally {
      setIsChanging(false);
    }
  }

  const addButton = can("staff.create") && (
    <Button onClick={() => setIsAddOpen(true)} disabled={isFull}>
      <UserPlus className="size-4" aria-hidden="true" />
      {t("staff.addButton")}
    </Button>
  );

  return (
    <>
      <title>{`${t("staff.title")} | MediFlow`}</title>
      <PageHeader
        title={t("staff.title")}
        description={t("staff.description", {
          facility: workspace.facility.name,
        })}
        actions={addButton}
      />

      <div className="space-y-6">
        <StaffLimitCard
          activeCount={activeCount}
          staffLimit={data.staffLimit}
          planName={planName}
        />

        {message && <Alert variant="success">{message}</Alert>}

        <Card padded={false}>
          <div className="space-y-4 border-b border-line p-4">
            <FilterTabs
              label={t("staff.filterByStatus")}
              value={status}
              onChange={setStatus}
              tabs={[
                {
                  value: "active",
                  label: t("staff.status.active"),
                  count: activeCount,
                },
                {
                  value: "inactive",
                  label: t("staff.status.inactive"),
                  count: data.members.length - activeCount,
                },
                {
                  value: "all",
                  label: t("staff.filter.all"),
                  count: data.members.length,
                },
              ]}
            />
            <div className="flex flex-wrap gap-3">
              <TextField
                id="staff-search"
                label={t("staff.search")}
                hideLabel
                type="search"
                placeholder={t("staff.searchPlaceholder")}
                icon={Search}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full sm:flex-1"
              />
              <Select
                id="staff-role-filter"
                label={t("staff.col.role")}
                hideLabel
                options={[
                  { value: "", label: t("staff.filter.allRoles") },
                  ...FACILITY_ROLES.map((item) => ({
                    value: item,
                    label: t(`role.${item}`),
                  })),
                ]}
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as FacilityRole | "")
                }
                className="w-full sm:w-52"
              />
            </div>
          </div>

          {visible.length > 0 ? (
            <StaffTable
              members={visible}
              yourAccountId={user?.id ?? ""}
              getActions={getActions}
              onAction={startAction}
            />
          ) : (
            <EmptyState
              icon={Users}
              title={t("staff.emptyTitle")}
              description={t("staff.emptyDescription")}
            />
          )}
        </Card>
      </div>

      <AddStaffDialog
        isOpen={isAddOpen}
        roles={assignableRoles}
        onClose={() => setIsAddOpen(false)}
        onAdded={() => refresh()}
      />
      <ChangeRoleDialog
        key={roleTarget?.membershipId}
        member={roleTarget}
        roles={assignableRoles}
        onClose={() => setRoleTarget(null)}
        onChanged={() =>
          refresh(t("staff.role.done", { name: roleTarget?.fullName ?? "" }))
        }
      />
      <ConfirmDialog
        isOpen={statusTarget !== null}
        title={
          statusTarget
            ? t(`staff.${statusTarget.action}.title`, {
                name: statusTarget.member.fullName,
              })
            : ""
        }
        message={statusTarget ? t(`staff.${statusTarget.action}.message`) : ""}
        confirmLabel={
          statusTarget ? t(`staff.${statusTarget.action}.confirm`) : ""
        }
        tone={statusTarget?.action === "deactivate" ? "danger" : "primary"}
        isLoading={isChanging}
        error={statusError}
        onConfirm={confirmStatus}
        onClose={() => setStatusTarget(null)}
      />
    </>
  );
}
