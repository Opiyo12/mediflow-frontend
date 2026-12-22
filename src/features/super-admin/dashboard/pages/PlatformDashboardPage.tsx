import { PageHeader } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/i18n";
import { getFirstName, getGreetingKey } from "@/lib/format";
import { PlatformOverview } from "../components/PlatformOverview";
import { QuickActionsMenu } from "../components/QuickActionsMenu";

/** The super admin's home page: how every facility on MediFlow is doing. */
export function PlatformDashboardPage() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <>
      <title>{`${t("dashboard.pageTitle")} | MediFlow`}</title>
      <PageHeader
        title={t(getGreetingKey(), {
          name: getFirstName(user?.fullName ?? ""),
        })}
        description={t("dashboard.platformDescription")}
        actions={<QuickActionsMenu />}
      />
      <PlatformOverview />
    </>
  );
}
