import { useState } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { useTranslation } from "@/i18n";

interface TemporaryPasswordDialogProps {
  name: string;
  password: string;
  onClose: () => void;
}

/** Shows a new temporary password once, with a button to copy it. */
export function TemporaryPasswordDialog({
  name,
  password,
  onClose,
}: TemporaryPasswordDialogProps) {
  const { t } = useTranslation();
  const [isCopied, setIsCopied] = useState(false);

  async function copyPassword() {
    await navigator.clipboard.writeText(password);
    setIsCopied(true);
  }

  return (
    <Modal isOpen title={t("user.newPasswordTitle")} onClose={onClose}>
      <p className="text-sm text-fg-muted">
        {t("user.newPasswordMessage", { name })}
      </p>

      <div className="mt-4 flex items-center gap-3 rounded-lg border border-line bg-muted/60 px-4 py-3">
        <KeyRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <code className="flex-1 font-mono text-base font-semibold tracking-wide text-fg">
          {password}
        </code>
        <Button variant="secondary" onClick={copyPassword}>
          {isCopied ? (
            <Check className="size-4 text-success" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          {isCopied ? t("common.copied") : t("common.copy")}
        </Button>
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={onClose}>{t("common.done")}</Button>
      </div>
    </Modal>
  );
}
