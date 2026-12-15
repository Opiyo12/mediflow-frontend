import { cn } from "@/lib/cn";

/** Shared look of every form input (TextField, Select, ...). */
export function getFieldInputClasses(hasError: boolean): string {
  return cn(
    "block w-full rounded-lg border bg-white py-2.5 text-sm text-slate-900 transition outline-none",
    "placeholder:text-slate-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50",
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/15"
      : "border-slate-300 focus:border-primary focus:ring-primary/15",
  );
}

/** Id of the hint/error text under a field, so screen readers can link it to the input. */
export function getFieldMessageId(fieldId: string): string {
  return `${fieldId}-message`;
}
