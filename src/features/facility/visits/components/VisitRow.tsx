import type { ReactNode } from "react";
import { Link } from "react-router";
import { Ambulance, Clock, Siren, TriangleAlert } from "lucide-react";
import {
  getFormalName,
  getPatientRecordUrl,
  usePatientText,
} from "@/features/facility/patients";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { ACUITY_BARS } from "../constants";
import {
  ACUITY_TARGET_MINUTES,
  isOverdue,
  minutesSince,
  TRIAGE_TARGET_MINUTES,
} from "../triageRules";
import type { VisitSummary } from "../types";
import { useWaitText } from "../hooks/useWaitText";
import { AcuityBadge } from "./AcuityBadge";
import { InfectionChip } from "./InfectionChip";

/**
 * One patient on a department board (Emergency or OPD): acuity, waiting time
 * against the target, who the patient is and why they came. The board adds
 * its own chips (`children`) and buttons (`actions`).
 */
export function VisitRow({
  visit,
  now,
  children,
  actions,
}: {
  visit: VisitSummary;
  now: number;
  children?: ReactNode;
  actions?: ReactNode;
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
          <InfectionChip infectionRisk={visit.infectionRisk} />
          {children}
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

      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </li>
  );
}
