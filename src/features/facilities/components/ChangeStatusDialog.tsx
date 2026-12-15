import { useState } from "react";
import { ConfirmDialog } from "@/components/ui";
import { getErrorMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";
import { facilitiesApi } from "../api/facilitiesApi";
import type { Facility } from "../types";

interface ChangeStatusDialogProps {
  facility: Facility;
  isOpen: boolean;
  onClose: () => void;
  /** Called after the status has been changed successfully. */
  onChanged: () => void;
}

/** Asks for confirmation, then suspends an active facility or reactivates a suspended one. */
export function ChangeStatusDialog({
  facility,
  isOpen,
  onClose,
  onChanged,
}: ChangeStatusDialogProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const isSuspending = facility.status === "active";

  async function handleConfirm() {
    setIsSaving(true);
    setError("");
    try {
      await facilitiesApi.updateFacilityStatus(
        facility.id,
        isSuspending ? "suspended" : "active",
      );
      onChanged();
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      isLoading={isSaving}
      error={error}
      tone={isSuspending ? "danger" : "primary"}
      title={
        isSuspending ? "Suspend this facility?" : "Reactivate this facility?"
      }
      confirmLabel={isSuspending ? "Suspend facility" : "Reactivate facility"}
      message={
        isSuspending ? (
          <p>
            Nobody at <strong>{facility.name}</strong> (
            {pluralize(facility.staffCount, "staff account")}) will be able to
            sign in until you reactivate it. Their data is kept safe.
          </p>
        ) : (
          <p>
            Staff at <strong>{facility.name}</strong> will be able to sign in
            again straight away.
          </p>
        )
      }
    />
  );
}
