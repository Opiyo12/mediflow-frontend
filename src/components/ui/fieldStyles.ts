import { cn } from "@/lib/cn";

/** Shared look of every form input (TextField, Select, ...). */
export function getFieldInputClasses(hasError: boolean): string {
  return cn(
    "block w-full rounded-lg border bg-surface py-2.5 text-sm text-fg transition outline-none",
    "placeholder:text-fg-subtle focus:ring-4 disabled:cursor-not-allowed disabled:bg-muted",
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/15"
      : "border-line focus:border-primary focus:ring-primary/15",
  );
}

/** Id of the hint/error text under a field, so screen readers can link it to the input. */
export function getFieldMessageId(fieldId: string): string {
  return `${fieldId}-message`;
}
