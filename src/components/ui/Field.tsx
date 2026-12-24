import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getFieldMessageId } from "./fieldStyles";

export interface FieldProps {
  id: string;
  label: string;
  /** Red message under the field. */
  error?: string;
  /** Grey helper text under the field (hidden while there is an error). */
  hint?: string;
  /** Hides the label visually but keeps it for screen readers (e.g. a search box). */
  hideLabel?: boolean;
  /** Shows a red * after the label. The form still checks the value itself. */
  isRequired?: boolean;
  className?: string;
}

/** The frame around every form input: label on top, hint or error underneath. */
export function Field({
  id,
  label,
  error,
  hint,
  hideLabel = false,
  isRequired = false,
  className,
  children,
}: FieldProps & { children: ReactNode }) {
  const message = error ?? hint;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn(
          "mb-1.5 block text-sm font-medium text-fg",
          hideLabel && "sr-only",
        )}
      >
        {label}
        {isRequired && (
          <span className="ml-0.5 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children}

      {message && (
        <p
          id={getFieldMessageId(id)}
          className={cn(
            "mt-1.5 text-xs",
            error ? "text-danger" : "text-fg-muted",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
