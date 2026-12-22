import { ArrowRight } from "lucide-react";
import { Alert, ButtonLink, Card, LoadingState } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import {
  FacilitiesTable,
  FacilityStats,
  facilitiesApi,
} from "@/features/super-admin/facilities";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { PendingActivationList } from "./PendingActivationList";
import { PlansBreakdown } from "./PlansBreakdown";

const RECENT_COUNT = 5;

/**
 * Super admin dashboard:
 *   status cards -> newest facilities | plans + facilities waiting for activation
 */
export function PlatformOverview() {
  const { t } = useTranslation();
  const {
    data: facilities,
    isLoading,
    error,
  } = useApiData(facilitiesApi.listFacilities);

  if (isLoading) {
    return <LoadingState label={t("dashboard.loading")} />;
  }

  if (error || !facilities) {
    return <Alert variant="error">{error}</Alert>;
  }

  return (
    <div className="space-y-6 motion-safe:animate-fade-in">
      <FacilityStats facilities={facilities} />

      {/* Wide screens: table + side column. Smaller screens: the side cards go below. */}
      {/* minmax(0, 1fr): lets wide tables scroll inside their card instead of stretching the page */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 2xl:grid-cols-3">
        <Card
          title={t("dashboard.recent")}
          padded={false}
          className="2xl:col-span-2"
          actions={
            <ButtonLink to={ROUTES.facilities} variant="ghost">
              {t("dashboard.viewAll")}
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          }
        >
          <FacilitiesTable facilities={facilities.slice(0, RECENT_COUNT)} />
        </Card>

        <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-6 md:grid-cols-2 2xl:grid-cols-1">
          <PendingActivationList facilities={facilities} />
          <PlansBreakdown facilities={facilities} />
        </div>
      </div>
    </div>
  );
}
