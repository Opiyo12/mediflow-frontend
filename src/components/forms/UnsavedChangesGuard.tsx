import { useBeforeUnload, useBlocker } from "react-router";
import { ConfirmDialog } from "@/components/ui";
import { useTranslation } from "@/i18n";

/**
 * Put this in a form page. While `hasChanges` is true, leaving the page
 * (a link, Back, closing the tab, reloading) first asks
 * "Leave without saving?", so typed work is never lost by accident.
 * Set `hasChanges` to false just before navigating away after a save.
 */
export function UnsavedChangesGuard({ hasChanges }: { hasChanges: boolean }) {
  const { t } = useTranslation();

  // Moves inside the app (links, Back, navigate()).
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges && currentLocation.pathname !== nextLocation.pathname,
  );

  // Closing the tab or reloading: the browser shows its own question.
  useBeforeUnload((event) => {
    if (hasChanges) event.preventDefault();
  });

  return (
    <ConfirmDialog
      isOpen={blocker.state === "blocked"}
      title={t("common.unsaved.title")}
      message={t("common.unsaved.message")}
      confirmLabel={t("common.unsaved.leave")}
      tone="danger"
      onConfirm={() => blocker.proceed?.()}
      onClose={() => blocker.reset?.()}
    />
  );
}
