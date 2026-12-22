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
import { useTranslation } from "@/i18n";
import { facilitiesApi } from "../api/facilitiesApi";
import { FacilityList } from "../components/FacilityList";
import { FacilityStats } from "../components/FacilityStats";

export function FacilitiesPage() {
  const { t } = useTranslation();
  const {
    data: facilities,
    isLoading,
    error,
  } = useApiData(facilitiesApi.listFacilities);

  const registerButton = (
    <ButtonLink to={ROUTES.newFacility}>
      <Plus className="size-4" aria-hidden="true" />
      {t("facilities.register")}
    </ButtonLink>
  );

  return (
    <>
      <title>{`${t("facilities.title")} | MediFlow`}</title>
      <PageHeader
        title={t("facilities.title")}
        description={t("facilities.description")}
        actions={registerButton}
      />

      {isLoading && !facilities && (
        <LoadingState label={t("facilities.loading")} />
      )}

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
                title={t("facilities.emptyTitle")}
                description={t("facilities.emptyDescription")}
                action={registerButton}
              />
            )}
          </Card>
        </div>
      )}
    </>
  );
}
