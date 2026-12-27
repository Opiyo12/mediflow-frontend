import { useState } from "react";
import { useParams } from "react-router";
import { Siren } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  DetailList,
  LoadingState,
  PageHeader,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import { PatientBanner } from "@/features/facility/patients";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { laboratoryApi } from "../api/laboratoryApi";
import { CancelOrderDialog } from "../components/CancelOrderDialog";
import { EnterResultsCard } from "../components/EnterResultsCard";
import { LabStatusBadge, PriorityBadge } from "../components/LabBadges";
import { OrderHistory } from "../components/OrderHistory";
import { ReleasedResultsCard } from "../components/ReleasedResultsCard";
import { SpecimenCard } from "../components/SpecimenCard";
import { VerifyCard } from "../components/VerifyCard";
import { useLabText } from "../hooks/useLabText";
import { isLate, TURNAROUND_MINUTES } from "../labRules";

/**
 * One test order, worked through by the laboratory: collect the specimen,
 * enter the results, a second person verifies and releases them. Each step
 * shows only to those whose role allows it; the server checks again.
 */
export function LabOrderPage() {
  const { orderId = "" } = useParams();
  const { t, language } = useTranslation();
  const { testName } = useLabText();
  const { user } = useAuth();
  const { can, workspace } = useWorkspace();
  const {
    data: order,
    error,
    reload,
  } = useApiData(() => laboratoryApi.getOrder(orderId), [orderId]);
  const [notice, setNotice] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [isChangingResults, setIsChangingResults] = useState(false);
  const backLink = { to: ROUTES.laboratory, label: t("lab.title") };

  if (error) {
    return (
      <>
        <PageHeader title={t("lab.orderPage.title")} backLink={backLink} />
        <Alert variant="error">{error}</Alert>
      </>
    );
  }
  if (!order) return <LoadingState label={t("lab.loading")} />;

  const canWork = can("laboratory.edit");
  const canApprove = can("laboratory.approve");
  const canCancel =
    (can("laboratory.create") || canWork) &&
    (order.status === "ordered" || order.status === "collected");

  function done(text: string) {
    setNotice(text);
    setIsChangingResults(false);
    reload();
  }

  const isOwnResult = order.resultedById === user?.id;
  // Results waiting for verification: only the person who entered them sees
  // the form at once; anyone else opens it on purpose (it makes them the
  // person who entered the results).
  const showResultsForm =
    canWork &&
    (order.status === "collected" ||
      (order.status === "resulted" &&
        (isOwnResult || isChangingResults || !canApprove)));

  const panelProps = { order, onDone: done, onReload: reload };
  const hours = TURNAROUND_MINUTES[order.priority] / 60;

  return (
    <>
      <title>{`${order.specimen?.accessionNumber ?? order.visitNumber} | MediFlow`}</title>
      <PageHeader
        title={testName(order.testCode)}
        description={t("lab.orderPage.description", {
          visitNumber: order.visitNumber,
        })}
        backLink={backLink}
        actions={
          canCancel && (
            <Button variant="ghost" onClick={() => setIsCancelling(true)}>
              {t("lab.cancel.button")}
            </Button>
          )
        }
      />

      {/* Keyed by version: after a change or "Load the latest", panels start again. */}
      <div className="space-y-6" key={order.updatedAt}>
        <PatientBanner patient={order.patient} />
        {notice && <Alert variant="success">{notice}</Alert>}
        {isLate(order) && (
          <Alert variant="warning">
            <span className="inline-flex items-center gap-1">
              <Siren className="size-4" aria-hidden="true" />
              {t("lab.orderPage.late", { hours })}
            </span>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            {showResultsForm && <EnterResultsCard {...panelProps} />}
            {canApprove && order.status === "resulted" && (
              <VerifyCard
                {...panelProps}
                isOwnResult={isOwnResult}
                onChangeResults={
                  canWork && !showResultsForm
                    ? () => setIsChangingResults(true)
                    : undefined
                }
                allowsSelfVerification={
                  workspace.facility.labAllowsSelfVerification
                }
              />
            )}
            {!canApprove && order.status === "resulted" && (
              <Alert variant="info">{t("lab.orderPage.awaitingVerify")}</Alert>
            )}
            {order.status === "released" && (
              <ReleasedResultsCard {...panelProps} canCorrect={canApprove} />
            )}
            <OrderHistory order={order} />
          </div>

          <div className="space-y-6">
            <Card title={t("lab.orderPage.details")}>
              <DetailList
                items={[
                  {
                    label: t("lab.field.priority"),
                    value: (
                      <span className="flex flex-wrap items-center gap-2">
                        <PriorityBadge priority={order.priority} />
                        <span className="text-xs text-fg-muted">
                          {t("lab.orderPage.target", { hours })}
                        </span>
                      </span>
                    ),
                  },
                  {
                    label: t("lab.orderPage.status"),
                    value: <LabStatusBadge order={order} />,
                  },
                  {
                    label: t("lab.orderPage.orderedBy"),
                    value: `${order.orderedBy} · ${formatDateTimeIn(order.orderedAt, language)}`,
                  },
                  {
                    label: t("lab.field.clinicalNote"),
                    value: order.clinicalNote || "—",
                  },
                ]}
              />
            </Card>
            {order.status !== "cancelled" && (
              <SpecimenCard {...panelProps} canWork={canWork} />
            )}
          </div>
        </div>
      </div>

      <CancelOrderDialog
        order={isCancelling ? order : null}
        onClose={() => setIsCancelling(false)}
        onCancelled={() => {
          setIsCancelling(false);
          done(t("lab.notice.cancelled"));
        }}
      />
    </>
  );
}
