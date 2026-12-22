import { Sparkles } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/i18n";
import { getFirstName, getGreetingKey } from "@/lib/format";

/** The home page for facility staff. For now a friendly note until their modules are built. */
export function FacilityDashboardPage() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <>
      <title>{`${t("dashboard.pageTitle")} | MediFlow`}</title>
      <PageHeader
        title={t(getGreetingKey(), {
          name: getFirstName(user?.fullName ?? ""),
        })}
        description={t("dashboard.facility.welcome", {
          name: user?.facility?.name ?? "",
        })}
      />
      <Card>
        <EmptyState
          icon={Sparkles}
          title={t("dashboard.facility.readyTitle")}
          description={t("dashboard.facility.readyDescription")}
        />
      </Card>
    </>
  );
}
