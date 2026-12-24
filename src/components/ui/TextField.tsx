import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Field } from "./Field";
import type { FieldProps } from "./Field";
import { getFieldInputClasses, getFieldMessageId } from "./fieldStyles";

export interface TextFieldProps
  extends FieldProps, Omit<ComponentProps<"input">, "id" | "className"> {
  /** Optional icon shown inside the input, on the left. */
  icon?: LucideIcon;
  /** Optional element inside the input, on the right (e.g. a "show password" button). */
  endAdornment?: ReactNode;
}

/**
 * A labelled text input with optional icon, hint and error message.
 * Accepts every normal <input> prop (value, onChange, type, placeholder, ...).
 */
export function TextField({
  id,
  label,
  error,
  hint,
  hideLabel,
  isRequired,
  className,
  icon: Icon,
  endAdornment,
  ...inputProps
}: TextFieldProps) {
  const hasMessage = Boolean(error ?? hint);

  return (
    <Field
      id={id}
      label={label}
      error={error}
      hint={hint}
      hideLabel={hideLabel}
      isRequired={isRequired}
      className={className}
    >
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
          />
        )}

        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-required={isRequired || undefined}
          aria-describedby={hasMessage ? getFieldMessageId(id) : undefined}
          className={cn(
            getFieldInputClasses(Boolean(error)),
            Icon ? "pl-10" : "pl-3",
            endAdornment ? "pr-11" : "pr-3",
          )}
          {...inputProps}
        />

        {endAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">
            {endAdornment}
          </div>
        )}
      </div>
    </Field>
  );
}
