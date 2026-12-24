import { cn } from "@/lib/cn";
import type { FieldProps } from "./Field";
import { getFieldMessageId } from "./fieldStyles";

interface RadioButtonsProps<TValue extends string> extends FieldProps {
  options: { value: TValue; label: string }[];
  value: TValue | "";
  onChange: (value: TValue) => void;
}

/**
 * A few choices side by side, as one row of buttons, e.g. Female / Male.
 * Quicker than a dropdown when there are only 2–4 choices.
 * Real radio buttons inside, so arrow keys and screen readers work as usual.
 */
export function RadioButtons<TValue extends string>({
  id,
  label,
  options,
  value,
  onChange,
  error,
  hint,
  hideLabel = false,
  isRequired = false,
  className,
}: RadioButtonsProps<TValue>) {
  const message = error ?? hint;

  return (
    <fieldset
      className={className}
      aria-describedby={message ? getFieldMessageId(id) : undefined}
    >
      <legend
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
      </legend>

      <div
        className={cn(
          "grid auto-cols-fr grid-flow-col gap-1 rounded-lg border bg-muted p-1",
          error ? "border-danger" : "border-line",
        )}
      >
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-center text-sm font-medium transition",
                "has-focus-visible:outline-2 has-focus-visible:outline-primary",
                isSelected
                  ? "bg-surface text-primary shadow-sm ring-1 ring-primary/30"
                  : "text-fg-muted hover:text-fg",
              )}
            >
              <input
                id={`${id}-${option.value}`}
                type="radio"
                name={id}
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>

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
    </fieldset>
  );
}
