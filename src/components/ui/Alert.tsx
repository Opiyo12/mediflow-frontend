import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type AlertVariant = "error" | "warning" | "success" | "info";

interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
}

const variantStyles: Record<
  AlertVariant,
  { classes: string; icon: LucideIcon }
> = {
  error: {
    classes: "border-danger/25 bg-danger-soft text-danger",
    icon: CircleAlert,
  },
  warning: {
    classes: "border-warning/25 bg-warning-soft text-warning",
    icon: TriangleAlert,
  },
  success: {
    classes: "border-success/25 bg-success-soft text-success",
    icon: CircleCheck,
  },
  info: { classes: "border-info/25 bg-info-soft text-info", icon: Info },
};

/** A coloured message box for errors, warnings, confirmations and notes. */
export function Alert({ variant = "info", children }: AlertProps) {
  const { classes, icon: Icon } = variantStyles[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm motion-safe:animate-fade-in",
        classes,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="flex-1">{children}</div>
    </div>
  );
}
