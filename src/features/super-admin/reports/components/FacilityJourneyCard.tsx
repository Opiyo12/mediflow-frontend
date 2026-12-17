import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui";
import { PLAN_KEYS, PlanBadge } from "@/features/plans";
import { FacilityStatusBadge } from "@/features/super-admin/facilities";
import type { FacilityStatus } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import type { FacilityJourney, PlatformReport } from "../types";

/** The four steps of the journey, in order. */
const STEPS: (keyof FacilityJourney)[] = [
  "registered",
  "activated",
  "paying",
  "payingAndActive",
];

const STATUSES: FacilityStatus[] = ["pending", "active", "suspended", "closed"];

/**
 * The flow every facility goes through: registered -> activated -> paying ->
 * still paying and active. Shows how many reach each step and how many stop.
 */
export function FacilityJourneyCard({ report }: { report: PlatformReport }) {
  const { t } = useTranslation();
  const { journey } = report;

  return (
    <Card
      title={t("reports.journey.title")}
      description={t("reports.journey.description")}
    >
      <ol className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-4">
        {STEPS.map((step, index) => {
          const count = journey[step];
          const share =
            journey.registered > 0
              ? Math.round((count / journey.registered) * 100)
              : 0;
          const previous = index > 0 ? journey[STEPS[index - 1]] : null;
          const stopped = previous === null ? 0 : previous - count;

          return (
            <li
              key={step}
              className="relative rounded-lg border border-line bg-muted/40 p-4 motion-safe:animate-slide-up"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              {/* The arrow between two steps (wide screens only) */}
              {index > 0 && (
                <ChevronRight
                  className="absolute top-1/2 -left-3 hidden size-4 -translate-y-1/2 rounded-full bg-surface text-fg-subtle ring-1 ring-line md:block"
                  aria-hidden="true"
                />
              )}
              <p className="text-xs font-medium tracking-wide text-fg-muted uppercase">
                {index + 1}. {t(`reports.journey.${step}`)}
              </p>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-fg tabular-nums">
                  {count}
                </span>
                <span className="text-sm text-fg-muted">{share}%</span>
              </p>
              {/* How far along this step is, compared with every registration */}
              <div
                className="mt-3 h-1.5 rounded-full bg-muted"
                aria-hidden="true"
              >
                <div
                  className="h-full origin-left rounded-full bg-primary motion-safe:animate-grow-x"
                  style={{ width: `${share}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-fg-muted">
                {t(`reports.journey.${step}Hint`)}
              </p>
              {stopped > 0 && (
                <p className="mt-1 text-xs font-medium text-warning">
                  {t("reports.journey.stopped", { count: stopped })}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid gap-6 border-t border-line pt-5 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-medium text-fg">
            {t("reports.byStatus")}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {STATUSES.map((status) => (
              <li key={status} className="flex items-center gap-2 text-sm">
                <FacilityStatusBadge status={status} />
                <span className="font-semibold text-fg tabular-nums">
                  {report.facilitiesByStatus[status]}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-medium text-fg">{t("reports.byPlan")}</h3>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {PLAN_KEYS.map((plan) => (
              <li key={plan} className="flex items-center gap-2 text-sm">
                <PlanBadge plan={plan} />
                <span className="font-semibold text-fg tabular-nums">
                  {report.facilitiesByPlan[plan]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
