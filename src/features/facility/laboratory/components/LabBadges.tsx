import { Badge } from "@/components/ui";
import type { BadgeTone } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { LabOrder, LabPriority, ResultFlag } from "../types";

const PRIORITY_TONES: Record<LabPriority, BadgeTone> = {
  stat: "danger",
  urgent: "warning",
  routine: "neutral",
};

/** STAT / Urgent / Routine, always with the word. */
export function PriorityBadge({ priority }: { priority: LabPriority }) {
  const { t } = useTranslation();
  return (
    <Badge tone={PRIORITY_TONES[priority]}>
      {t(`lab.priority.${priority}`)}
    </Badge>
  );
}

const STATUS_TONES: Record<LabOrder["status"], BadgeTone> = {
  ordered: "warning",
  collected: "info",
  resulted: "accent",
  released: "success",
  cancelled: "neutral",
};

/** Where the order is. A corrected result says so. */
export function LabStatusBadge({
  order,
}: {
  order: Pick<LabOrder, "status" | "corrections">;
}) {
  const { t } = useTranslation();
  const isCorrected =
    order.status === "released" && order.corrections.length > 0;
  return (
    <Badge tone={isCorrected ? "warning" : STATUS_TONES[order.status]}>
      {isCorrected
        ? t("lab.status.corrected")
        : t(`lab.status.${order.status}`)}
    </Badge>
  );
}

const FLAG_STYLES: Record<Exclude<ResultFlag, "">, string> = {
  L: "bg-info-soft text-info",
  H: "bg-warning-soft text-warning",
  LL: "bg-danger text-white",
  HH: "bg-danger text-white",
  A: "bg-warning-soft text-warning",
};

/** H, L, critical LL / HH, A: the letters with their meaning for screen readers. */
export function ResultFlagBadge({ flag }: { flag: ResultFlag }) {
  const { t } = useTranslation();
  if (!flag) return null;
  return (
    <span
      className={`inline-flex rounded px-1.5 py-0.5 text-xs font-bold ${FLAG_STYLES[flag]}`}
      title={t(`lab.flag.${flag}`)}
      data-flag={flag}
    >
      {flag}
      <span className="sr-only"> {t(`lab.flag.${flag}`)}</span>
    </span>
  );
}
