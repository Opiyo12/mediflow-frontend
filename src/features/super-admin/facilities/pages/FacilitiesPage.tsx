import { Building2, Plus } from "lucide-react";
import {
  Alert,
  ButtonLink,
  Card,
  EmptyState,
  LoadingState,
  PageHeader,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useApiData } from "@/hooks/useApiData";
import { facilitiesApi } from "../api/facilitiesApi";
import { FacilityList } from "../components/FacilityList";
import { FacilityStats } from "../components/FacilityStats";

export function FacilitiesPage() {
  const {
    data: facilities,
    isLoading,
    error,
  } = useApiData(facilitiesApi.listFacilities);

  const registerButton = (
    <ButtonLink to={ROUTES.newFacility}>
      <Plus className="size-4" aria-hidden="true" />
      Register facility
    </ButtonLink>
  );

  return (
    <>
      <title>Medical Facilities | MediFlow</title>
      <PageHeader
        title="Medical Facilities"
        description="Hospitals, clinics and health centres using MediFlow."
        actions={registerButton}
      />

      {isLoading && !facilities && <LoadingState label="Loading facilities…" />}

      {error && <Alert variant="error">{error}</Alert>}

      {facilities && (
        <div className="space-y-6">
          <FacilityStats facilities={facilities} />

          <Card padded={false}>
            {facilities.length > 0 ? (
              <FacilityList facilities={facilities} />
            ) : (
              <EmptyState
                icon={Building2}
                title="No facilities yet"
                description="Register the first hospital or clinic to start using MediFlow."
                action={registerButton}
              />
            )}
          </Card>
        </div>
      )}
    </>
  );
}
