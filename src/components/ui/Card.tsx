import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CardProps {
  title?: string;
  description?: string;
  /** Buttons or links shown on the right of the title. */
  actions?: ReactNode;
  /** false = no inner padding, e.g. for a table that should touch the edges. */
  padded?: boolean;
  className?: string;
  children: ReactNode;
}

/** A box that groups related content, with an optional title bar. */
export function Card({
  title,
  description,
  actions,
  padded = true,
  className,
  children,
}: CardProps) {
  return (
    <section
      className={cn(
        "rounded-xl border border-line bg-surface shadow-sm",
        className,
      )}
    >
      {title && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-fg">{title}</h2>
            {description && (
              <p className="mt-0.5 text-sm text-fg-muted">{description}</p>
            )}
          </div>
          {actions}
        </header>
      )}

      <div className={cn(padded && "p-5")}>{children}</div>
    </section>
  );
}
