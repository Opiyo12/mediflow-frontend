import { Link } from "react-router";
import { Ambulance, Clock, Siren, TriangleAlert } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";
import {
  getFormalName,
  getPatientRecordUrl,
  usePatientText,
} from "@/features/facility/patients";
import {
  ACUITY_BARS,
  ACUITY_TARGET_MINUTES,
  AcuityBadge,
  isOverdue,
  minutesSince,
  TRIAGE_TARGET_MINUTES,
} from "@/features/facility/visits";
import type { VisitSummary } from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { getTriageUrl } from "../utils/emergencyLinks";

/** "8 min", "1 h 05 min" */
function useWaitText() {
  const { t } = useTranslation();
  return (minutes: number) =>
    minutes < 60
      ? t("emergency.wait.minutes", { minutes })
      : t("emergency.wait.hours", {
          hours: Math.floor(minutes / 60),
          minutes: String(minutes % 60).padStart(2, "0"),
        });
}

/** One patient on the Emergency board, with what can be done next. */
export function BoardRow({
  visit,
  now,
  canEdit,
  isBusy,
  onStartTreatment,
  onClose,
}: {
  visit: VisitSummary;
  now: number;
  canEdit: boolean;
  isBusy: boolean;
  onStartTreatment: (visit: VisitSummary) => void;
  onClose: (visit: VisitSummary) => void;
}) {
  const { t } = useTranslation();
  const { ageAndSex } = usePatientText();
  const waitText = useWaitText();
  const { patient } = visit;
  const waited = minutesSince(visit.arrivedAt, now);
  const overdue = isOverdue(visit, now);
  const target =
    visit.status === "awaiting_triage"
      ? TRIAGE_TARGET_MINUTES
      : visit.acuity
        ? ACUITY_TARGET_MINUTES[visit.acuity]
        : null;
  const complaint =
    visit.latestTriage?.chiefComplaint || visit.reasonForVisit || "—";

  return (
    <li
      className="relative flex flex-wrap items-center gap-x-4 gap-y-3 py-3 pr-4 pl-5"
      data-visit={visit.visitNumber}
    >
      <span
        className={cn(
          "absolute inset-y-0 left-0 w-1.5",
          visit.acuity ? ACUITY_BARS[visit.acuity] : "bg-line",
        )}
        aria-hidden="true"
      />

      <div className="w-44 shrink-0">
        <AcuityBadge acuity={visit.acuity} />
        <p
          className={cn(
            "mt-1.5 flex items-center gap-1 text-xs",
            overdue ? "font-semibold text-danger" : "text-fg-muted",
          )}
        >
          {overdue ? (
            <TriangleAlert className="size-3.5" aria-hidden="true" />
          ) : (
            <Clock className="size-3.5" aria-hidden="true" />
          )}
          {waitText(waited)}
          {overdue && ` · ${t("emergency.overdue")}`}
          {!overdue && target !== null && target > 0 && (
            <span className="text-fg-subtle"> / {waitText(target)}</span>
          )}
        </p>
      </div>

      <div className="min-w-0 flex-1 basis-56">
        <p className="flex flex-wrap items-center gap-2">
          <Link
            to={getPatientRecordUrl(patient.id)}
            className="font-semibold text-fg hover:text-primary"
          >
            {getFormalName(patient)}
          </Link>
          {patient.identityStatus === "temporary" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">
              <Siren className="size-3" aria-hidden="true" />
              {t("emergency.temporary")}
            </span>
          )}
          {visit.arrivalMode === "ambulance" && (
            <Ambulance
              className="size-4 text-fg-muted"
              aria-label={t("emergency.arrival.ambulance")}
            />
          )}
        </p>
        <p className="text-xs text-fg-muted">
          <span className="font-mono">{patient.mrn}</span> ·{" "}
          {ageAndSex(patient)} ·{" "}
          <span className="font-mono">{visit.visitNumber}</span>
        </p>
        <p className="mt-0.5 truncate text-sm text-fg">{complaint}</p>
        {visit.status === "in_treatment" && (
          <p className="text-xs text-fg-muted">
            {t("emergency.treatedBy", { name: visit.treatedBy })}
          </p>
        )}
      </div>

      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <ButtonLink
            to={getTriageUrl(visit.id)}
            size="sm"
            variant={
              visit.status === "awaiting_triage" ? "primary" : "secondary"
            }
          >
            {visit.acuity ? t("emergency.retriage") : t("emergency.triage")}
          </ButtonLink>
          {visit.status !== "in_treatment" && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onStartTreatment(visit)}
              disabled={isBusy}
            >
              {t("emergency.startTreatment")}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onClose(visit)}
            disabled={isBusy}
          >
            {t("emergency.closeVisit")}
          </Button>
        </div>
      )}
    </li>
  );
}
