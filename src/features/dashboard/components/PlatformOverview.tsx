import { ArrowRight } from "lucide-react";
import { Alert, ButtonLink, Card, LoadingState } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import {
  FacilitiesTable,
  FacilityStats,
  facilitiesApi,
} from "@/features/facilities";
import { useApiData } from "@/hooks/useApiData";

const RECENT_COUNT = 5;

/** Super admin dashboard: numbers across all facilities + the newest facilities. */
export function PlatformOverview() {
  const {
    data: facilities,
    isLoading,
    error,
  } = useApiData(facilitiesApi.listFacilities);

  if (isLoading) {
    return <LoadingState label="Loading overview…" />;
  }

  if (error || !facilities) {
    return <Alert variant="error">{error}</Alert>;
  }

  return (
    <div className="space-y-6">
      <FacilityStats facilities={facilities} />

      <Card
        title="Recently added facilities"
        padded={false}
        actions={
          <ButtonLink to={ROUTES.facilities} variant="secondary">
            View all
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        }
      >
        <FacilitiesTable facilities={facilities.slice(0, RECENT_COUNT)} />
      </Card>
    </div>
  );
}
