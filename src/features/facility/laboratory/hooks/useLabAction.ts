import { useState } from "react";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";

/**
 * Runs one laboratory action (collect, save results, verify...) and keeps
 * what the panel shows meanwhile: busy, the error, and whether someone else
 * saved the order first (409, BR-LAB-14). Typed values are kept on a
 * conflict, so nothing is lost before the person loads the latest version.
 */
export function useLabAction(onDone: (notice: string) => void) {
  const { t } = useTranslation();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [isConflict, setIsConflict] = useState(false);

  async function run(action: () => Promise<unknown>, notice: string) {
    if (isBusy) return;
    setIsBusy(true);
    setError("");
    setIsConflict(false);
    try {
      await action();
      onDone(notice);
    } catch (failure) {
      const conflict = isConflictError(failure);
      setIsConflict(conflict);
      setError(
        conflict ? t("lab.error.changedMeanwhile") : getErrorMessage(failure),
      );
    } finally {
      setIsBusy(false);
    }
  }

  return { run, isBusy, error, setError, isConflict };
}
