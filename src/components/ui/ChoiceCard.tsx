import type { ComponentProps, ReactNode } from "react";
import { Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

interface ChoiceCardProps extends Omit<ComponentProps<"input">, "type"> {
  /** "checkbox" = pick many (e.g. modules), "radio" = pick one (e.g. a plan). */
  type: "checkbox" | "radio";
  title: string;
  description?: string;
  icon?: LucideIcon;
  /** Extra content on the right of the title, e.g. a price. */
  aside?: ReactNode;
  /** Extra content under the description, e.g. a feature list. */
  children?: ReactNode;
}

/** A large clickable card that works like a checkbox or radio button. */
export function ChoiceCard({
  type,
  title,
  description,
  icon: Icon,
  aside,
  children,
  checked,
  disabled,
  ...inputProps
}: ChoiceCardProps) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer gap-3 rounded-xl border p-4 transition",
        "has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary",
        checked
          ? "border-primary bg-primary-soft"
          : "border-line bg-surface hover:border-fg-subtle",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      {/* The real input is hidden but still works with the keyboard and screen readers. */}
      <input
        type={type}
        checked={checked}
        disabled={disabled}
        className="sr-only"
        {...inputProps}
      />

      {Icon && (
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg transition",
            checked ? "bg-primary text-on-primary" : "bg-muted text-fg-muted",
          )}
        >
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      )}

      <div className="min-w-0 flex-1 pr-6">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-fg">{title}</span>
          {aside}
        </div>
        {description && (
          <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
        )}
        {children}
      </div>

      {/* Tick in the corner when selected */}
      <span
        className={cn(
          "absolute top-3 right-3 flex size-5 items-center justify-center rounded-full border transition",
          checked
            ? "scale-100 border-primary bg-primary text-on-primary"
            : "scale-90 border-line text-transparent",
        )}
      >
        <Check className="size-3" aria-hidden="true" />
      </span>
    </label>
  );
}
