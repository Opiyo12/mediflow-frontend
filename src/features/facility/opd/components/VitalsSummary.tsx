import { Card } from "@/components/ui";
import { AcuityBadge } from "@/features/facility/visits";
import type { TriageAssessment } from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";

/** The vital signs shown to the clinician, in this order. */
const SHOWN = [
  "systolic",
  "diastolic",
  "heartRate",
  "respiratoryRate",
  "temperature",
  "spo2",
  "glucose",
  "weight",
  "painScore",
] as const;

/** The latest triage at a glance: acuity, complaint and vital signs. */
export function VitalsSummary({ triage }: { triage: TriageAssessment | null }) {
  const { t, language } = useTranslation();

  if (!triage) {
    return (
      <Card title={t("opd.vitals.title")}>
        <p className="text-sm text-warning">{t("opd.vitals.none")}</p>
      </Card>
    );
  }

  return (
    <Card
      title={t("opd.vitals.title")}
      description={t("opd.vitals.recorded", {
        time: formatDateTimeIn(triage.recordedAt, language),
        name: triage.recordedBy,
      })}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <AcuityBadge acuity={triage.acuity} size="sm" />
          <span className="text-sm text-fg">{triage.chiefComplaint}</span>
        </div>
        <dl className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {SHOWN.map((field) => (
            <div key={field}>
              <dt className="text-xs text-fg-muted">
                {t(`triage.vital.${field}`)}
              </dt>
              <dd className="text-sm font-semibold text-fg">
                {triage.vitals[field] ?? "—"}
                {triage.vitals[field] !== null && (
                  <span className="ml-1 text-xs font-normal text-fg-muted">
                    {/* The pain unit is a long hint; "/ 10" says it here. */}
                    {field === "painScore" ? "/ 10" : t(`triage.unit.${field}`)}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}
