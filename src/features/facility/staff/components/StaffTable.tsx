import { MoreHorizontal, RotateCcw, UserCog, UserX } from "lucide-react";
import {
  Avatar,
  Badge,
  Dropdown,
  DropdownItem,
  getButtonClasses,
} from "@/components/ui";
import { useTranslation } from "@/i18n";
import { formatDateIn, formatTimeAgo } from "@/lib/format";
import type { StaffMember } from "../types";

export type StaffAction = "changeRole" | "deactivate" | "reactivate";

interface StaffTableProps {
  members: StaffMember[];
  /** The signed-in person's account, to mark "You". */
  yourAccountId: string;
  /** Which actions to offer for a member (none = no menu). */
  getActions: (member: StaffMember) => StaffAction[];
  onAction: (member: StaffMember, action: StaffAction) => void;
}

const ACTION_ICONS = {
  changeRole: UserCog,
  deactivate: UserX,
  reactivate: RotateCcw,
};

/** The staff list: who they are, their role, status and last sign-in. */
export function StaffTable({
  members,
  yourAccountId,
  getActions,
  onAction,
}: StaffTableProps) {
  const { t, language } = useTranslation();

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
          <tr>
            <th scope="col" className="px-5 py-3">
              {t("staff.col.person")}
            </th>
            <th scope="col" className="px-5 py-3">
              {t("staff.col.role")}
            </th>
            <th scope="col" className="px-5 py-3">
              {t("staff.col.status")}
            </th>
            <th scope="col" className="px-5 py-3 whitespace-nowrap">
              {t("staff.col.lastSignIn")}
            </th>
            <th scope="col" className="px-5 py-3">
              {t("staff.col.joined")}
            </th>
            <th scope="col">
              <span className="sr-only">{t("staff.col.actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {members.map((member) => {
            const actions = getActions(member);
            return (
              <tr key={member.membershipId} className="hover:bg-muted/40">
                <td className="min-w-60 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={member.fullName} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-medium text-fg">
                        {member.fullName}
                        {member.accountId === yourAccountId && (
                          <Badge tone="info">{t("staff.you")}</Badge>
                        )}
                      </p>
                      <p className="truncate text-xs text-fg-muted">
                        {member.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-fg">
                  {t(`role.${member.role}`)}
                </td>
                <td className="px-5 py-3">
                  <Badge
                    tone={member.status === "active" ? "success" : "neutral"}
                  >
                    {t(`staff.status.${member.status}`)}
                  </Badge>
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                  {member.lastSignInAt
                    ? formatTimeAgo(member.lastSignInAt, language)
                    : t("common.never")}
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                  {formatDateIn(member.joinedAt, language)}
                </td>
                <td className="pr-4 text-right">
                  {actions.length > 0 && (
                    <Dropdown
                      align="right"
                      label={t("staff.actionsFor", { name: member.fullName })}
                      triggerClassName={getButtonClasses("ghost", false, "sm")}
                      trigger={
                        <MoreHorizontal className="size-4" aria-hidden="true" />
                      }
                    >
                      {actions.map((action) => (
                        <DropdownItem
                          key={action}
                          icon={ACTION_ICONS[action]}
                          tone={action === "deactivate" ? "danger" : "default"}
                          onClick={() => onAction(member, action)}
                        >
                          {t(`staff.action.${action}`)}
                        </DropdownItem>
                      ))}
                    </Dropdown>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
