import { LayoutGrid } from "lucide-react";
import { Card } from "@/components/ui";
import { groupByCategory, useModuleNames } from "@/features/modules";
import { useTranslation } from "@/i18n";
import type { ModuleRow } from "../types";

interface ModulesSummaryProps {
  rows: ModuleRow[];
}

/** A thin progress bar, e.g. 7 of 12. */
function ProgressBar({ value, total }: { value: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-primary transition-all duration-500"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

/** One small figure in the summary, e.g. "BETA SWITCHED ON · 2 of 6". */
function SummaryFigure({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-lg bg-muted/60 px-4 py-3">
      <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">
        {label}
      </p>
      <p className="mt-1 truncate text-base font-semibold text-fg">{value}</p>
      <p className="mt-0.5 text-xs text-fg-muted">{hint}</p>
    </div>
  );
}

/**
 * The general summary at the top of Module Management:
 * how many modules are on, the key figures, and each category's progress.
 */
export function ModulesSummary({ rows }: ModulesSummaryProps) {
  const { t, plural } = useTranslation();
  const { moduleName, moduleNames, categoryName } = useModuleNames();
  const onRows = rows.filter((row) => row.isOn);
  const coreRows = rows.filter((row) => row.info.isCore);
  const betaRows = rows.filter((row) => row.info.maturity === "beta");
  const betaOnCount = betaRows.filter((row) => row.isOn).length;

  // The optional module used by the most facilities (core ones are used by all).
  const mostUsed = onRows
    .filter((row) => !row.info.isCore && row.facilityCount > 0)
    .sort((a, b) => b.facilityCount - a.facilityCount)[0];

  // Switched on for the platform, but no facility has picked it yet.
  const unusedCount = onRows.filter((row) => row.facilityCount === 0).length;

  const categories = groupByCategory(rows.map((row) => row.info)).map(
    (group) => ({
      ...group,
      onCount: onRows.filter((row) => row.info.category === group.category)
        .length,
    }),
  );

  return (
    <Card>
      {/* Headline */}
      <div className="flex flex-wrap items-center gap-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary/20">
          <LayoutGrid className="size-6" aria-hidden="true" />
        </span>

        <div className="min-w-60 flex-1">
          <p className="text-lg font-semibold text-fg">
            {t("modules.summary.enabled", {
              on: onRows.length,
              total: rows.length,
            })}
          </p>
          <p className="mt-0.5 text-sm text-fg-muted">
            {t("modules.summary.hint")}
          </p>
          <div className="mt-3 max-w-md">
            <ProgressBar value={onRows.length} total={rows.length} />
          </div>
        </div>

        <span className="rounded-full bg-success-soft px-3 py-1 text-xs font-medium text-success ring-1 ring-success/20 ring-inset">
          {t("modules.summary.everyFacility")}
        </span>
      </div>

      {/* Key figures */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryFigure
          label={t("modules.summary.core")}
          value={t("modules.summary.coreValue", { count: coreRows.length })}
          hint={moduleNames(coreRows.map((row) => row.info.key))}
        />
        <SummaryFigure
          label={t("modules.summary.beta")}
          value={t("modules.summary.betaValue", {
            on: betaOnCount,
            total: betaRows.length,
          })}
          hint={t("modules.summary.betaHint")}
        />
        <SummaryFigure
          label={t("modules.summary.mostUsed")}
          value={
            mostUsed
              ? moduleName(mostUsed.info.key)
              : t("modules.summary.noneYet")
          }
          hint={
            mostUsed
              ? t(`modules.usage.used.${plural(mostUsed.facilityCount)}`, {
                  count: mostUsed.facilityCount,
                })
              : t("modules.summary.noOptional")
          }
        />
        <SummaryFigure
          label={t("modules.summary.unused")}
          value={t(`modules.summary.unusedValue.${plural(unusedCount)}`, {
            count: unusedCount,
          })}
          hint={t("modules.summary.unusedHint")}
        />
      </div>

      {/* Progress per category */}
      <div className="mt-6 grid gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((category) => (
          <div key={category.category}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
              <span className="truncate font-medium text-fg-muted">
                {categoryName(category.category)}
              </span>
              <span className="shrink-0 text-fg-subtle">
                {category.onCount}/{category.modules.length}
              </span>
            </div>
            <ProgressBar
              value={category.onCount}
              total={category.modules.length}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}
