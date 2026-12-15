import type { ReactNode } from "react";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  /** Explain what will happen, in plain words. */
  message: ReactNode;
  confirmLabel: string;
  /** "danger" for actions that block or remove something. */
  tone?: "primary" | "danger";
  isLoading?: boolean;
  /** Shown inside the dialog if the action failed. */
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks "Are you sure?" before an important action. */
export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  tone = "primary",
  isLoading = false,
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onClose}>
      <div className="text-sm text-slate-600">{message}</div>

      {error && (
        <div className="mt-4">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant={tone} onClick={onConfirm} isLoading={isLoading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
