import { Alert, Button } from "@/components/ui";
import { useTranslation } from "@/i18n";

/** The error of a laboratory action; after a conflict, a way to load the latest version. */
export function ActionError({
  error,
  isConflict,
  onReload,
}: {
  error: string;
  isConflict: boolean;
  onReload: () => void;
}) {
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <Alert variant="error">
      <span>{error}</span>
      {isConflict && (
        <Button
          size="sm"
          variant="secondary"
          className="ml-3"
          onClick={onReload}
        >
          {t("lab.loadLatest")}
        </Button>
      )}
    </Alert>
  );
}
