import type { ReactNode } from "react";
import { Alert, Button, Modal } from "@/components/ui";
import { useTranslation } from "@/i18n";

interface DialogFrameProps {
  title: string;
  size?: "md" | "lg";
  confirmLabel: string;
  isSaving: boolean;
  /** false = the confirm button is greyed out (e.g. nothing changed yet). */
  canConfirm?: boolean;
  /** Shown above the buttons if saving failed. */
  error: string;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** The parts every subscription dialog shares: title, content, error and buttons. */
export function DialogFrame({
  title,
  size = "md",
  confirmLabel,
  isSaving,
  canConfirm = true,
  error,
  onConfirm,
  onClose,
  children,
}: DialogFrameProps) {
  const { t } = useTranslation();

  return (
    <Modal isOpen title={title} size={size} onClose={onClose}>
      <div className="mt-3">{children}</div>

      {error && (
        <div className="mt-4">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={isSaving}>
          {t("common.cancel")}
        </Button>
        <Button onClick={onConfirm} isLoading={isSaving} disabled={!canConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
