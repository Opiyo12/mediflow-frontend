import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TabItem<TValue extends string> {
  value: TValue;
  label: string;
  icon?: LucideIcon;
}

interface TabsProps<TValue extends string> {
  /** Name of the tab bar for screen readers, e.g. "Facility sections". */
  label: string;
  tabs: TabItem<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
}

/** A row of tabs with an underline under the selected one. */
export function Tabs<TValue extends string>({
  label,
  tabs,
  value,
  onChange,
}: TabsProps<TValue>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-1 overflow-x-auto border-b border-line"
    >
      {tabs.map((tab) => {
        const isSelected = tab.value === value;
        const Icon = tab.icon;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(tab.value)}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition",
              isSelected
                ? "border-primary text-primary"
                : "border-transparent text-fg-muted hover:border-line hover:text-fg",
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
