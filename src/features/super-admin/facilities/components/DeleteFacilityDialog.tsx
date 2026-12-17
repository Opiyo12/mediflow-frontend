import { useState } from "react";
import { useNavigate } from "react-router";
import { Alert, Button, Modal, TextField } from "@/components/ui";
import { ROUTES } from "@/config/routes";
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
    <Modal isOpen={isOpen} title="Delete facility permanently?" onClose={close}>
      <div className="space-y-4 text-sm text-fg-muted">
        <p>
          <strong className="text-fg">{facility.name}</strong>, its staff links
          and its history will be removed for good. This can't be undone.
        </p>
        <p>
          People's accounts are kept, because they may work at other facilities.
        </p>

        <TextField
          id="confirm-name"
          label={`Type "${facility.name}" to confirm`}
          value={typedName}
          onChange={(event) => setTypedName(event.target.value)}
          autoComplete="off"
        />

        {error && <Alert variant="error">{error}</Alert>}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={close} disabled={isDeleting}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={deleteForGood}
          disabled={!nameMatches}
          isLoading={isDeleting}
        >
          Delete permanently
        </Button>
      </div>
    </Modal>
  );
}
