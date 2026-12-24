import { useState } from "react";
import { Alert, Button, Modal, Select } from "@/components/ui";
import type { FacilityRole } from "@/features/auth";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { staffApi } from "../api/staffApi";
import type { StaffMember } from "../types";

interface ChangeRoleDialogProps {
  /** The person to change, or `null` when the dialog is closed. */
  member: StaffMember | null;
  roles: FacilityRole[];
  onClose: () => void;
  onChanged: () => void;
}

/** Gives a staff member another role. Their access changes at their next page load. */
export function ChangeRoleDialog({
  member,
  roles,
  onClose,
  onChanged,
}: ChangeRoleDialogProps) {
  const { t } = useTranslation();
  // Starts empty = "keep the current role" (the key on the dialog resets it per person).
  const [role, setRole] = useState<FacilityRole | "">("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!member) return null;
  const chosenRole = role || member.role;

  async function save() {
    if (!member) return;
    setIsSaving(true);
    setError("");
    try {
      await staffApi.changeRole(member.membershipId, chosenRole);
      onChanged();
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      title={t("staff.role.title", { name: member.fullName })}
      onClose={onClose}
    >
      <div className="space-y-4">
        <Select
          id="new-role"
          label={t("staff.add.role")}
          hint={t("staff.role.hint")}
          options={roles.map((item) => ({
            value: item,
            label: t(`role.${item}`),
          }))}
          value={chosenRole}
          onChange={(event) => setRole(event.target.value as FacilityRole)}
        />
        {error && <Alert variant="error">{error}</Alert>}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={isSaving}>
          {t("common.cancel")}
        </Button>
        <Button
          onClick={save}
          isLoading={isSaving}
          disabled={chosenRole === member.role}
        >
          {t("staff.role.save")}
        </Button>
      </div>
    </Modal>
  );
}
