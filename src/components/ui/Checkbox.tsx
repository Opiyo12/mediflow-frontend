import type { ComponentProps } from "react";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  id: string;
  label: string;
}

export function Checkbox({ id, label, ...inputProps }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700"
    >
      <input
        id={id}
        type="checkbox"
        className="size-4 cursor-pointer rounded border-slate-300 accent-primary"
        {...inputProps}
      />
      {label}
    </label>
  );
}
