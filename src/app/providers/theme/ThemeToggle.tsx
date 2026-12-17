import { Moon, Sun } from "lucide-react";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { useTheme } from "./useTheme";

/**
 * A sun / moon switch for light and dark mode.
 * The knob slides to the sun (left) for light mode, and to the moon (right) for dark mode.
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={t("theme.darkMode")}
      title={isDark ? t("theme.switchToLight") : t("theme.switchToDark")}
      onClick={toggleTheme}
      className="relative inline-flex h-8 w-15 shrink-0 items-center rounded-full bg-muted ring-1 ring-line transition ring-inset hover:ring-fg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {/* Faint sun and moon at each end of the track */}
      <Sun
        className="absolute left-2 size-4 text-fg-subtle"
        aria-hidden="true"
      />
      <Moon
        className="absolute right-2 size-4 text-fg-subtle"
        aria-hidden="true"
      />

      {/* The knob covers the current mode's icon and shows it in colour */}
      <span
        className={cn(
          "absolute left-1 flex size-6 items-center justify-center rounded-full bg-surface shadow-sm ring-1 ring-line transition-transform duration-300 ease-out",
          isDark && "translate-x-7",
        )}
      >
        {isDark ? (
          <Moon className="size-3.5 text-primary" aria-hidden="true" />
        ) : (
          <Sun className="size-3.5 text-warning" aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
