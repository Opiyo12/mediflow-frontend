import { cn } from "@/lib/cn";

export interface FilterTab<TValue extends string> {
  value: TValue;
  label: string;
  /** Optional number shown next to the label. */
  count?: number;
}

interface FilterTabsProps<TValue extends string> {
  /** Describes the group for screen readers, e.g. "Filter by status". */
  label: string;
  tabs: FilterTab<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
}

/** A row of buttons for quick filtering, e.g. All / Active / Suspended. */
export function FilterTabs<TValue extends string>({
  label,
  tabs,
  value,
  onChange,
}: FilterTabsProps<TValue>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap rounded-lg bg-muted p-1"
    >
      {tabs.map((tab) => {
        const isSelected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition",
              isSelected
                ? "bg-surface text-fg shadow-sm"
                : "text-fg-muted hover:text-fg",
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-xs text-fg-subtle tabular-nums">
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
