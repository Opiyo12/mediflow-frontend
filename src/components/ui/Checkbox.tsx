import type { ComponentProps } from "react";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  id: string;
  label: string;
}

export function Checkbox({ id, label, ...inputProps }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className="inline-flex cursor-pointer items-center gap-2 text-sm text-fg-muted"
    >
      <input
        id={id}
        type="checkbox"
        className="size-4 cursor-pointer rounded accent-primary"
        {...inputProps}
      />
      {label}
    </label>
  );
}
