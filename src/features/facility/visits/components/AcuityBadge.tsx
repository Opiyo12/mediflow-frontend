import type { Acuity } from "../types";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { ACUITY_COLOURS } from "../constants";

/**
 * The triage colour with its words, e.g. "RED · Resuscitation".
 * `null` = not triaged yet.
 */
export function AcuityBadge({
  acuity,
  size = "md",
}: {
  acuity: Acuity | null;
  size?: "sm" | "md";
}) {
  const { t } = useTranslation();
  const text = acuity
    ? `${t(`triage.acuity.${acuity}`)} · ${t(`triage.acuity.${acuity}Meaning`)}`
    : t("triage.notTriaged");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md font-semibold whitespace-nowrap",
        size === "sm" ? "px-1.5 py-0.5 text-xs" : "px-2 py-1 text-xs",
        acuity
          ? ACUITY_COLOURS[acuity]
          : "border border-dashed border-fg-subtle text-fg-muted",
      )}
    >
      {text}
    </span>
  );
}
