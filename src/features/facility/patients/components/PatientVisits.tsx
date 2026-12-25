import { Link } from "react-router";
import { ClipboardList } from "lucide-react";
import { Alert, Card, EmptyState, LoadingState } from "@/components/ui";
// Straight to the files, not the visits index: the visits feature uses the
// patients index, and importing back through it would make a loop.
import { visitsApi } from "@/features/facility/visits/api/visitsApi";
import { AcuityBadge } from "@/features/facility/visits/components/AcuityBadge";
import type { VisitSummary } from "@/features/facility/visits/types";
import { getConsultationUrl } from "@/features/facility/visits/utils/visitLinks";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";

/** The patient's visits, newest first, with how each one ended. */
export function PatientVisits({ patientId }: { patientId: string }) {
  const { t, language } = useTranslation();
  const { can } = useWorkspace();
  const { data: visits, error } = useApiData(
    () => visitsApi.listPatientVisits(patientId),
    [patientId],
  );

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!visits) return <LoadingState label={t("patients.visits.loading")} />;
  if (visits.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={ClipboardList}
          title={t("patients.visits.emptyTitle")}
          description={t("patients.visits.emptyDescription")}
        />
      </Card>
    );
  }

  return (
    <Card padded={false}>
      <ul className="divide-y divide-line">
        {visits.map((visit) => (
          <li
            key={visit.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm"
          >
            <div className="w-48">
              {/* Clinical notes are for clinical staff only (BR-OPD-14). */}
              {visit.type === "outpatient" && can("opd.edit") ? (
                <Link
                  to={getConsultationUrl(visit.id)}
                  className="font-mono text-xs text-primary hover:underline"
                >
                  {visit.visitNumber}
                </Link>
              ) : (
                <p className="font-mono text-xs text-fg">{visit.visitNumber}</p>
              )}
              <p className="text-xs text-fg-muted">
                {visit.clinic
                  ? t(`opd.clinic.${visit.clinic}`)
                  : t(`patients.visits.type.${visit.type}`)}{" "}
                · {formatDateTimeIn(visit.arrivedAt, language)}
              </p>
            </div>
            <AcuityBadge acuity={visit.acuity} size="sm" />
            <p className="min-w-0 flex-1 truncate text-fg">
              {visit.latestTriage?.chiefComplaint ||
                visit.reasonForVisit ||
                "—"}
            </p>
            <p className="text-xs font-medium text-fg-muted">
              {statusText(visit, t)}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function statusText(
  visit: VisitSummary,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (visit.status === "closed" && visit.followUpDate) {
    return t("opd.followUpOn", {
      outcome: t(`emergency.outcome.${visit.outcome ?? "discharged"}`),
      date: visit.followUpDate,
    });
  }
  return visit.status === "closed" && visit.outcome
    ? t(`emergency.outcome.${visit.outcome}`)
    : t(`emergency.status.${visit.status}`);
}
