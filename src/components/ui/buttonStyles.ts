import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary shadow-sm hover:bg-primary-hover",
  secondary: "border border-line bg-surface text-fg shadow-sm hover:bg-muted",
  danger: "bg-danger text-white shadow-sm hover:opacity-90",
  ghost: "text-fg-muted hover:bg-muted hover:text-fg",
};

/** "sm" for buttons inside table rows, "md" everywhere else. */
export type ButtonSize = "sm" | "md";

const sizeClasses: Record<ButtonSize, string> = {
  sm: "gap-1.5 px-3 py-1.5 text-xs whitespace-nowrap",
  md: "gap-2 px-4 py-2.5 text-sm",
};

/** Shared look of Button and ButtonLink, so both always match. */
export function getButtonClasses(
  variant: ButtonVariant,
  fullWidth = false,
  size: ButtonSize = "md",
): string {
  return cn(
    "inline-flex items-center justify-center rounded-lg font-semibold transition active:scale-[0.98]",
    sizeClasses[size],
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    "disabled:pointer-events-none disabled:opacity-60",
    variantClasses[variant],
    fullWidth && "w-full",
  );
}
