import type { LucideIcon } from "lucide-react";
import { toPercent } from "./chartScale";

export interface BarListItem {
  key: string;
  label: string;
  value: number;
  icon?: LucideIcon;
}

interface BarListProps {
  /** What the list shows, for screen readers, e.g. "Facilities per module". */
  label: string;
  items: BarListItem[];
  /** The value of a full bar. Defaults to the largest value. */
  max?: number;
  /** How a value is written next to its bar, e.g. (n) => `${n} of 4`. */
  formatValue?: (value: number) => string;
}

/** A ranked list with a bar under each name: easy to compare, easy to read. */
export function BarList({
  label,
  items,
  max = Math.max(0, ...items.map((item) => item.value)),
  formatValue = String,
}: BarListProps) {
  return (
    <ul aria-label={label} className="space-y-3">
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <li key={item.key}>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-fg">
                {Icon && (
                  <Icon
                    className="size-4 shrink-0 text-fg-subtle"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{item.label}</span>
              </span>
              <span className="shrink-0 text-fg-muted tabular-nums">
                {formatValue(item.value)}
              </span>
            </div>
            <div
              className="mt-1.5 h-2 rounded-full bg-muted"
              aria-hidden="true"
            >
              <div
                className="h-full origin-left rounded-full bg-primary motion-safe:animate-grow-x"
                style={{
                  width: toPercent(item.value, max),
                  animationDelay: `${Math.min(index, 10) * 40}ms`,
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
