import { FlaskConical } from "lucide-react";
import { Alert, Card, LoadingState } from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabText } from "../hooks/useLabText";
import { LabStatusBadge } from "./LabBadges";
import { ResultTable } from "./ResultTable";

/**
 * The patient's released laboratory results, newest first (BR-LAB-09).
 * Results not yet verified never show here.
 */
export function PatientLabResults({ patientId }: { patientId: string }) {
  const { t, language } = useTranslation();
  const { testName } = useLabText();
  const { data: orders, error } = useApiData(
    () => laboratoryApi.listPatientResults(patientId),
    [patientId],
  );

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!orders) return <LoadingState label={t("lab.loading")} />;
  if (orders.length === 0) {
    return (
      <Card>
        <p className="flex items-center gap-2 text-sm text-fg-muted">
          <FlaskConical className="size-4" aria-hidden="true" />
          {t("lab.patient.none")}
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4" data-patient-results>
      {orders.map((order) => (
        <Card key={order.id}>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-fg">
                {testName(order.testCode)}
              </span>
              <LabStatusBadge order={order} />
              <span className="ml-auto font-mono text-xs text-fg-muted">
                {order.specimen?.accessionNumber} · {order.visitNumber}
              </span>
            </div>
            <ResultTable testCode={order.testCode} results={order.results} />
            <p className="text-xs text-fg-muted">
              {t("lab.verifiedBy", {
                name: order.verifiedBy,
                time: formatDateTimeIn(order.verifiedAt!, language),
              })}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
