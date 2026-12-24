import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Field } from "./Field";
import type { FieldProps } from "./Field";
import { getFieldInputClasses, getFieldMessageId } from "./fieldStyles";

interface TextAreaProps
  extends FieldProps, Omit<ComponentProps<"textarea">, "id" | "className"> {}

/** A labelled box for longer text (several lines). Same look as TextField. */
export function TextArea({
  id,
  label,
  error,
  hint,
  hideLabel,
  isRequired,
  className,
  rows = 4,
  ...textAreaProps
}: TextAreaProps) {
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
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-required={isRequired || undefined}
        aria-describedby={hasMessage ? getFieldMessageId(id) : undefined}
        className={cn(getFieldInputClasses(Boolean(error)), "resize-y px-3")}
        {...textAreaProps}
      />
    </Field>
  );
}
