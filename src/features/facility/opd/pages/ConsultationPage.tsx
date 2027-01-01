import { useState } from "react";
import { useParams } from "react-router";
import { Stethoscope } from "lucide-react";
import { Alert, Button, Card, LoadingState, PageHeader } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { PatientBanner } from "@/features/facility/patients";
import { VisitLabOrders } from "@/features/facility/laboratory";
import {
  InfectionChip,
  isOpen,
  PregnancyChip,
  visitsApi,
} from "@/features/facility/visits";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { ConsultationForm } from "../components/ConsultationForm";
import { ConsultationView } from "../components/ConsultationView";
import { VitalsSummary } from "../components/VitalsSummary";

/** Loads the visit and its consultation together. */
async function loadConsultation(visitId: string) {
  const [visit, consultation] = await Promise.all([
    visitsApi.getVisit(visitId),
    visitsApi.getConsultation(visitId),
  ]);
  return { visit, consultation };
}

/**
 * The consultation of one outpatient visit. A clinician (opd.approve) writes
 * and signs it; other clinical staff (opd.edit) can read it (BR-OPD-14).
 * Once signed it is read-only, with addenda (BR-OPD-10).
 */
export function ConsultationPage() {
  const { visitId = "" } = useParams();
  const { t } = useTranslation();
  const { can, hasModule } = useWorkspace();
  const { data, error, reload } = useApiData(
    () => loadConsultation(visitId),
    [visitId],
  );
  const backLink = { to: ROUTES.opd, label: t("opd.title") };
  const canWrite = can("opd.approve");

  if (error) {
    return (
      <>
        <PageHeader title={t("opd.consultation.title")} backLink={backLink} />
        <Alert variant="error">{error}</Alert>
      </>
    );
  }
  if (!data) return <LoadingState label={t("opd.consultation.loading")} />;

  const { visit, consultation } = data;
  const isOutpatient = visit.type === "outpatient";
  const canEditDraft =
    canWrite &&
    isOutpatient &&
    isOpen(visit) &&
    consultation?.status === "draft";

  return (
    <>
      <title>{`${t("opd.consultation.title")} ${visit.visitNumber} | MediFlow`}</title>
      <PageHeader
        title={t("opd.consultation.title")}
        description={t("opd.consultation.description", {
          visitNumber: visit.visitNumber,
          clinic: visit.clinic ? t(`opd.clinic.${visit.clinic}`) : "—",
        })}
        backLink={backLink}
      />
      <div className="space-y-6">
        <PatientBanner
          patient={visit.patient}
          visitChips={
            <>
              <InfectionChip infectionRisk={visit.infectionRisk} />
              <PregnancyChip
                patient={visit.patient}
                pregnancy={visit.pregnancy}
              />
            </>
          }
        />

        {!isOutpatient && (
          <Alert variant="warning">
            {t("opd.consultation.transferred", {
              visitNumber: visit.visitNumber,
            })}
          </Alert>
        )}

        <VitalsSummary triage={visit.latestTriage} />

        {!consultation && (
          <NotStarted
            visitId={visit.id}
            version={visit.updatedAt}
            canStart={canWrite && isOutpatient && isOpen(visit)}
            isClosed={!isOpen(visit)}
            isTriaged={visit.acuity !== null}
            isPaymentHeld={visit.isPaymentHeld}
            onStarted={reload}
          />
        )}

        {consultation &&
          (canEditDraft ? (
            // Keyed by version: after "Load the latest" the form starts again.
            <ConsultationForm
              key={consultation.updatedAt}
              visit={visit}
              consultation={consultation}
              onReload={reload}
            />
          ) : (
            <>
              <ConsultationView
                consultation={consultation}
                canAddAddendum={canWrite}
                onChanged={reload}
              />
              {/* Results often arrive after signing: still readable, still to acknowledge. */}
              {hasModule("laboratory") && can("laboratory.view") && (
                <VisitLabOrders
                  visitId={visit.id}
                  patient={visit.patient}
                  canOrder={false}
                  canAct={canWrite && can("laboratory.create")}
                />
              )}
            </>
          ))}
      </div>
    </>
  );
}

/** No consultation yet: a clinician can start one here. */
function NotStarted({
  visitId,
  version,
  canStart,
  isClosed,
  isTriaged,
  isPaymentHeld,
  onStarted,
}: {
  visitId: string;
  version: string;
  canStart: boolean;
  isClosed: boolean;
  isTriaged: boolean;
  /** BR-BIL-03: waiting for the cashier. */
  isPaymentHeld: boolean;
  onStarted: () => void;
}) {
  const { t } = useTranslation();
  const [error, setError] = useState("");
  const [isStarting, setIsStarting] = useState(false);

  async function start() {
    if (isStarting) return;
    setIsStarting(true);
    setError("");
    try {
      await visitsApi.startConsultation(visitId, version);
      onStarted();
    } catch (startError) {
      setError(
        isConflictError(startError)
          ? t("emergency.error.changedMeanwhile")
          : getErrorMessage(startError),
      );
      setIsStarting(false);
    }
  }

  return (
    <Card>
      <div className="space-y-3">
        <p className="text-sm text-fg-muted">
          {isClosed
            ? t("opd.consultation.none")
            : t("opd.consultation.notStarted")}
        </p>
        {canStart && !isTriaged && (
          <Alert variant="warning">{t("opd.consultation.notTriaged")}</Alert>
        )}
        {canStart && isPaymentHeld && (
          <Alert variant="warning">{t("billing.heldHint")}</Alert>
        )}
        {error && <Alert variant="error">{error}</Alert>}
        {canStart && (
          <Button
            onClick={start}
            isLoading={isStarting}
            disabled={isPaymentHeld}
          >
            <Stethoscope className="size-4" aria-hidden="true" />
            {t("opd.startConsultation")}
          </Button>
        )}
      </div>
    </Card>
  );
}
