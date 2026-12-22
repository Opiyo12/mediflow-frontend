import { Users } from "lucide-react";
import {
  Alert,
  Avatar,
  Badge,
  Card,
  EmptyState,
  LoadingState,
} from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateIn } from "@/lib/format";
import { facilitiesApi } from "../../api/facilitiesApi";
import type { Facility } from "../../types";

/** Everyone who works at the facility. The facility admin manages this list. */
export function StaffTab({ facility }: { facility: Facility }) {
  const { t, plural, language } = useTranslation();
  const {
    data: members,
    isLoading,
    error,
  } = useApiData(
    () => facilitiesApi.getFacilityMembers(facility.id),
    [facility],
  );

  if (isLoading && !members)
    return <LoadingState label={t("facilities.staff.loading")} />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!members) return null;

  return (
    <Card
      title={t("facilities.staff.title")}
      description={t(`facilities.staff.description.${plural(members.length)}`, {
        count: members.length,
      })}
      padded={false}
    >
      {members.length === 0 ? (
        <EmptyState
          icon={Users}
          title={t("facilities.staff.emptyTitle")}
          description={t("facilities.staff.emptyDescription")}
        />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3">
                  {t("facilities.field.name")}
                </th>
                <th scope="col" className="px-5 py-3">
                  {t("facilities.field.role")}
                </th>
                <th scope="col" className="px-5 py-3">
                  {t("facilities.col.status")}
                </th>
                <th scope="col" className="px-5 py-3">
                  {t("facilities.staff.joined")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {members.map((member) => (
                <tr key={member.membershipId}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={member.fullName} />
                      <div className="min-w-0">
                        <p className="font-medium text-fg">{member.fullName}</p>
                        <p className="truncate text-xs text-fg-muted">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                    {t(`role.${member.role}`)}
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      tone={member.status === "active" ? "success" : "neutral"}
                    >
                      {member.status === "active"
                        ? t("facilities.staff.active")
                        : t("facilities.staff.inactive")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                    {formatDateIn(member.joinedAt, language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
