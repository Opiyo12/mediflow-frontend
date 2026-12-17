import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

interface IconButtonProps extends ComponentProps<"button"> {
  icon: LucideIcon;
  /** What the button does. Read by screen readers and shown as a tooltip. */
  label: string;
}

/** A small square button with only an icon, e.g. the menu or theme button. */
export function IconButton({
  icon: Icon,
  label,
  className,
  ...buttonProps
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-fg-muted transition hover:bg-muted hover:text-fg",
        "focus-visible:outline-2 focus-visible:outline-primary",
        className,
      )}
      {...buttonProps}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
