import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { Field } from "./Field";
import type { FieldProps } from "./Field";
import { getFieldInputClasses, getFieldMessageId } from "./fieldStyles";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps
  extends FieldProps, Omit<ComponentProps<"select">, "id" | "className"> {
  options: SelectOption[];
  /** Greyed-out first option shown until the user picks something, e.g. "Choose a type". */
  placeholder?: string;
}

/** A labelled dropdown. Same look and behaviour as TextField. */
export function Select({
  id,
  label,
  error,
  hint,
  hideLabel,
  isRequired,
  className,
  options,
  placeholder,
  ...selectProps
}: SelectProps) {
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
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-required={isRequired || undefined}
          aria-describedby={hasMessage ? getFieldMessageId(id) : undefined}
          className={cn(
            getFieldInputClasses(Boolean(error)),
            "appearance-none pr-10 pl-3",
          )}
          {...selectProps}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-fg-subtle"
        />
      </div>
    </Field>
  );
}
