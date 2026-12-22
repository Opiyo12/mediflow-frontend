import { useState } from "react";
import { useNavigate } from "react-router";
import { Alert, Button, Modal, TextField } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { facilitiesApi } from "../api/facilitiesApi";
import type { Facility } from "../types";

interface DeleteFacilityDialogProps {
  facility: Facility;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Permanently deletes an archived facility.
 * The user must type the facility's name, so it can't happen by accident.
 */
export function DeleteFacilityDialog({
  facility,
  isOpen,
  onClose,
}: DeleteFacilityDialogProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [typedName, setTypedName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const nameMatches = typedName.trim() === facility.name;

  function close() {
    setTypedName("");
    setError("");
    onClose();
  }

  async function deleteForGood() {
    setIsDeleting(true);
    setError("");
    try {
      await facilitiesApi.deleteFacility(facility.id);
      navigate(ROUTES.facilities, { replace: true });
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
      setIsDeleting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} title={t("facilities.delete.title")} onClose={close}>
      <div className="space-y-4 text-sm text-fg-muted">
        <p>{t("facilities.delete.message", { name: facility.name })}</p>
        <p>{t("facilities.delete.accountsKept")}</p>

        <TextField
          id="confirm-name"
          label={t("facilities.delete.typeToConfirm", { name: facility.name })}
          value={typedName}
          onChange={(event) => setTypedName(event.target.value)}
          autoComplete="off"
        />

        {error && <Alert variant="error">{error}</Alert>}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={close} disabled={isDeleting}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="danger"
          onClick={deleteForGood}
          disabled={!nameMatches}
          isLoading={isDeleting}
        >
          {t("facilities.delete.confirm")}
        </Button>
      </div>
    </Modal>
  );
}
