import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  "neutral" | "success" | "warning" | "danger" | "info" | "accent";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-muted text-fg-muted ring-line",
  success: "bg-success-soft text-success ring-success/20",
  warning: "bg-warning-soft text-warning ring-warning/20",
  danger: "bg-danger-soft text-danger ring-danger/20",
  info: "bg-info-soft text-info ring-info/20",
  accent: "bg-accent-soft text-accent ring-accent/20",
};

/** A small coloured label for a status, e.g. "Active" or "Suspended". */
export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        toneClasses[tone],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}
