import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/cn";

interface LogoProps {
  /** "dark" text for light backgrounds, "light" text for dark backgrounds. */
  variant?: "dark" | "light";
  /** Small line under the name, e.g. "Platform Administration". */
  subtitle?: string;
  /** Hide the text on large screens (used by the collapsed sidebar). */
  collapsed?: boolean;
  className?: string;
}

export function Logo({
  variant = "dark",
  subtitle,
  collapsed = false,
  className,
}: LogoProps) {
  const isLight = variant === "light";

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          isLight
            ? "bg-white/15 text-white"
            : // Light mode: a solid tile. Dark mode: an outlined tile with a glowing icon.
              "bg-primary text-on-primary dark:bg-primary-soft dark:text-primary dark:ring-1 dark:ring-primary/30",
        )}
      >
        <HeartPulse className="size-5" aria-hidden="true" />
      </span>

      <span className={cn("min-w-0", collapsed && "lg:hidden")}>
        <span
          className={cn(
            "block text-lg leading-tight font-semibold whitespace-nowrap",
            isLight ? "text-white" : "text-fg",
          )}
        >
          MediFlow
        </span>
        {subtitle && (
          <span className="block truncate text-xs text-fg-muted">
            {subtitle}
          </span>
        )}
      </span>
    </div>
  );
}
