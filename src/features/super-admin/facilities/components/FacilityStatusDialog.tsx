import { useState } from "react";
import { ConfirmDialog } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { facilitiesApi } from "../api/facilitiesApi";
import { FACILITY_ACTIONS } from "../constants";
import type { Facility, FacilityAction } from "../types";

interface FacilityStatusDialogProps {
  facility: Facility;
  /** The action to confirm, or `null` when the dialog is closed. */
  action: FacilityAction | null;
  onClose: () => void;
  /** Called after the status has changed, to reload the page data. */
  onChanged: () => void;
}

/** "Are you sure?" for activate / suspend / reinstate / close / restore. */
export function FacilityStatusDialog({
  facility,
  action,
  onClose,
  onChanged,
}: FacilityStatusDialogProps) {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  if (!action) {
    return null;
  }

  const details = FACILITY_ACTIONS[action];

  function close() {
    setError("");
    onClose();
  }

  async function confirm() {
    if (!action) return;
    setIsSaving(true);
    setError("");
    try {
      await facilitiesApi.changeFacilityStatus(facility.id, action);
      onChanged();
      close();
    } catch (changeError) {
      setError(getErrorMessage(changeError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ConfirmDialog
      isOpen
      title={t(`facilityAction.${action}.confirmTitle`)}
      message={t(`facilityAction.${action}.message`, { name: facility.name })}
      confirmLabel={t(`facilityAction.${action}.confirmLabel`)}
      tone={details.tone}
      isLoading={isSaving}
      error={error}
      onConfirm={confirm}
      onClose={close}
    />
  );
}
