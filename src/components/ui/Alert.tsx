import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type AlertVariant = "error" | "success" | "info";

interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
}

const variantStyles: Record<
  AlertVariant,
  { classes: string; icon: LucideIcon }
> = {
  error: {
    classes: "border-red-200 bg-red-50 text-red-800",
    icon: CircleAlert,
  },
  success: {
    classes: "border-green-200 bg-green-50 text-green-800",
    icon: CircleCheck,
  },
  info: { classes: "border-blue-200 bg-blue-50 text-blue-800", icon: Info },
};

/** A coloured message box for errors, confirmations and notes. */
export function Alert({ variant = "info", children }: AlertProps) {
  const { classes, icon: Icon } = variantStyles[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
        classes,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
