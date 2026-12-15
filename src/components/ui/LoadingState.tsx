import { LoaderCircle } from "lucide-react";

/** A centred spinner with a short message, shown while data loads. */
export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500"
    >
      <LoaderCircle
        className="size-5 animate-spin text-primary"
        aria-hidden="true"
      />
      {label}
    </div>
  );
}
