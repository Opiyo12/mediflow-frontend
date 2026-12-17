import { cn } from "@/lib/cn";
import { getNiceMax, toPercent } from "./chartScale";

export interface ColumnChartItem {
  key: string;
  /** Short name under the column, e.g. "Dec". */
  label: string;
  /** Longer name in the tooltip and the screen-reader table, e.g. "December 2026". */
  fullLabel: string;
  value: number;
  /** An extra line in the tooltip, e.g. "8 registered so far". */
  detail?: string;
}

interface ColumnChartProps {
  /** What the chart shows, for screen readers, e.g. "New facilities per month". */
  label: string;
  /** Name of the value column in the screen-reader table, e.g. "Facilities". */
  valueLabel: string;
  items: ColumnChartItem[];
  /** How a value is written, e.g. (n) => "$1,200". */
  formatValue?: (value: number) => string;
}

/**
 * A simple column chart (one bar per item, e.g. per month), made with plain HTML.
 * - Hover or focus a column to see its value.
 * - Only the last column shows its number, so the chart stays calm.
 * - Screen readers get the same data as a table.
 */
export function ColumnChart({
  label,
  valueLabel,
  items,
  formatValue = String,
}: ColumnChartProps) {
  const max = getNiceMax(Math.max(0, ...items.map((item) => item.value)));
  const gridLines = [max, max / 2, 0];
  // With many columns, phones show every other label so they don't overlap.
  const isCrowded = items.length > 6;

  return (
    <figure>
      <div className="flex gap-3" aria-hidden="true">
        {/* The scale on the left */}
        <div className="flex h-48 flex-col justify-between text-right text-xs text-fg-subtle tabular-nums">
          {gridLines.map((value) => (
            <span key={value} className="-my-2 leading-4">
              {formatValue(value)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          {/* Grid lines, behind the columns */}
          <div className="absolute inset-x-0 top-0 flex h-48 flex-col justify-between">
            {gridLines.map((value) => (
              <div
                key={value}
                className={cn(
                  "border-t",
                  value === 0 ? "border-line" : "border-dashed border-line/70",
                )}
              />
            ))}
          </div>

          {/* The columns */}
          <ol className="relative flex h-48 items-end gap-1 sm:gap-2">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;
              return (
                <li
                  key={item.key}
                  className="group relative flex h-full flex-1 items-end justify-center"
                >
                  {/* The number above the last column */}
                  {isLast && item.value > 0 && (
                    <span
                      className="absolute left-1/2 -translate-x-1/2 text-xs font-semibold text-fg tabular-nums"
                      style={{
                        bottom: `calc(${toPercent(item.value, max)} + 4px)`,
                      }}
                    >
                      {formatValue(item.value)}
                    </span>
                  )}

                  <div
                    className={cn(
                      "w-full max-w-10 rounded-t-sm transition-[height,background-color] duration-500",
                      item.value > 0
                        ? "bg-primary group-hover:bg-primary-hover"
                        : "h-0.5 bg-line",
                    )}
                    style={
                      item.value > 0
                        ? { height: toPercent(item.value, max) }
                        : undefined
                    }
                  />

                  {/* Tooltip, shown on hover, just above the column.
                      On the right half it opens to the left, so it never leaves the chart. */}
                  <div
                    className={cn(
                      "pointer-events-none invisible absolute z-10 w-max max-w-48 rounded-lg border border-line bg-surface px-3 py-2 text-xs opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100",
                      index < items.length / 2 ? "left-0" : "right-0",
                    )}
                    style={{
                      bottom: `calc(${toPercent(item.value, max)} + 8px)`,
                    }}
                  >
                    <p className="font-medium text-fg">{item.fullLabel}</p>
                    <p className="mt-0.5 text-fg-muted">
                      <span className="font-semibold text-fg tabular-nums">
                        {formatValue(item.value)}
                      </span>{" "}
                      {valueLabel.toLowerCase()}
                    </p>
                    {item.detail && (
                      <p className="mt-0.5 text-fg-muted">{item.detail}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Labels under the columns */}
          <ol className="mt-2 flex gap-1 sm:gap-2">
            {items.map((item, index) => (
              <li
                key={item.key}
                className={cn(
                  "flex-1 truncate text-center text-xs text-fg-muted",
                  isCrowded && index % 2 === 1 && "invisible sm:visible",
                )}
              >
                {item.label}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* The same data for screen readers */}
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{label}</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.key}>
              <th scope="row">{item.fullLabel}</th>
              <td>
                {formatValue(item.value)}
                {item.detail && ` (${item.detail})`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
