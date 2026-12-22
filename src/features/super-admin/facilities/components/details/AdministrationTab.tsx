import { ShieldCheck, UserX } from "lucide-react";
import { Alert, Avatar, Card, EmptyState, LoadingState } from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateIn } from "@/lib/format";
import { facilitiesApi } from "../../api/facilitiesApi";
import type { Facility } from "../../types";

/** The facility's administrator(s): the people who run it on MediFlow. */
export function AdministrationTab({ facility }: { facility: Facility }) {
  const { t, language } = useTranslation();
  const {
    data: members,
    isLoading,
    error,
  } = useApiData(
    () => facilitiesApi.getFacilityMembers(facility.id),
    [facility],
  );

  if (isLoading && !members) return <LoadingState />;
  if (error) return <Alert variant="error">{error}</Alert>;

  const admins = (members ?? []).filter(
    (member) => member.role === "facility_admin",
  );

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card
        title={t("facilities.admins.title")}
        padded={false}
        className="lg:col-span-2"
      >
        {admins.length === 0 ? (
          <EmptyState
            icon={UserX}
            title={t("facilities.admins.noneTitle")}
            description={t("facilities.admins.noneDescription")}
          />
        ) : (
          <ul className="divide-y divide-line">
            {admins.map((admin) => (
              <li
                key={admin.membershipId}
                className="flex items-center gap-4 px-5 py-4"
              >
                <Avatar name={admin.fullName} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-fg">{admin.fullName}</p>
                  <p className="truncate text-sm text-fg-muted">
                    {admin.email}
                  </p>
                </div>
                <p className="hidden text-xs text-fg-muted sm:block">
                  {t("facilities.admins.since", {
                    date: formatDateIn(admin.joinedAt, language),
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-sm font-semibold text-fg">
          {t("facilities.admins.whatTitle")}
        </h3>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-fg-muted">
          <li>{t("facilities.admins.what1")}</li>
          <li>{t("facilities.admins.what2")}</li>
          <li>{t("facilities.admins.what3")}</li>
        </ul>
        <p className="mt-4 text-xs text-fg-subtle">
          {t("facilities.admins.sharedNote")}
        </p>
      </Card>
    </div>
  );
}
