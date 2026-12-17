import type { ReactNode } from "react";
import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type StatTone = "primary" | "success" | "warning" | "danger" | "neutral";

const toneClasses: Record<StatTone, string> = {
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-muted text-fg-muted",
};

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  /** Small text under the number, e.g. "Staff can sign in". */
  hint?: string;
  tone?: StatTone;
  /** Optional page to open when the card is clicked. */
  to?: string;
}

/** One headline number on a dashboard, e.g. "Active facilities: 12". */
export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "primary",
  to,
}: StatCardProps) {
  const content = (
    <>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg",
          toneClasses[tone],
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm text-fg-muted">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-fg tabular-nums">
          {value}
        </p>
        {hint && <p className="mt-0.5 text-xs text-fg-muted">{hint}</p>}
      </div>
    </>
  );

  const classes =
    "flex items-start gap-4 rounded-xl border border-line bg-surface p-5 shadow-sm";

  // A clickable card lifts slightly on hover.
  if (to) {
    return (
      <Link
        to={to}
        className={cn(
          classes,
          "transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md",
        )}
      >
        {content}
      </Link>
    );
  }
  return <div className={classes}>{content}</div>;
}
