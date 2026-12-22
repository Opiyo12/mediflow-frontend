import { LoaderCircle } from "lucide-react";
import { useTranslation } from "@/i18n";

/** A centred spinner with a short message, shown while data loads. */
export function LoadingState({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-16 text-sm text-fg-muted"
    >
      <LoaderCircle
        className="size-5 animate-spin text-primary"
        aria-hidden="true"
      />
      {label ?? t("common.loading")}
    </div>
  );
}
