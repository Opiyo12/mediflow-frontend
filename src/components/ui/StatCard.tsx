import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type StatTone = "primary" | "success" | "warning" | "danger";

const toneClasses: Record<StatTone, string> = {
  primary: "bg-primary-soft text-primary",
  success: "bg-green-50 text-success",
  warning: "bg-amber-50 text-warning",
  danger: "bg-red-50 text-danger",
};

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  /** Small text under the number, e.g. "2 suspended". */
  hint?: string;
  tone?: StatTone;
}

/** One headline number on a dashboard, e.g. "Active facilities: 12". */
export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "primary",
}: StatCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg",
          toneClasses[tone],
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
          {value}
        </p>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  );
}
