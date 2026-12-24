import { UsersRound } from "lucide-react";
import { Alert, Card } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { isAtStaffLimit } from "../utils/staffRules";

interface StaffLimitCardProps {
  activeCount: number;
  /** `null` = the plan has no limit. */
  staffLimit: number | null;
  planName: string;
}

/** "4 of 10 staff accounts used", with a bar that turns orange near the limit. */
export function StaffLimitCard({
  activeCount,
  staffLimit,
  planName,
}: StaffLimitCardProps) {
  const { t } = useTranslation();
  const isFull = isAtStaffLimit(activeCount, staffLimit);
  const percent =
    staffLimit === null ? 0 : Math.min(100, (activeCount / staffLimit) * 100);

  return (
    <Card>
      <div className="flex items-center gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <UsersRound className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-fg">
            {staffLimit === null
              ? t("staff.limit.unlimited", { count: activeCount })
              : t("staff.limit.used", {
                  count: activeCount,
                  limit: staffLimit,
                })}
          </p>
          <p className="text-xs text-fg-muted">
            {staffLimit === null
              ? t("staff.limit.unlimitedHint", { plan: planName })
              : t("staff.limit.hint", { plan: planName })}
          </p>
          {staffLimit !== null && (
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={staffLimit}
              aria-valuenow={activeCount}
              aria-label={t("staff.limit.label")}
            >
              <div
                className={cn(
                  "h-full origin-left rounded-full motion-safe:animate-grow-x",
                  percent >= 100
                    ? "bg-danger"
                    : percent >= 80
                      ? "bg-warning"
                      : "bg-primary",
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          )}
        </div>
      </div>
      {isFull && (
        <div className="mt-4">
          <Alert variant="warning">
            {t("staff.limit.reached", { plan: planName })}
          </Alert>
        </div>
      )}
    </Card>
  );
}
