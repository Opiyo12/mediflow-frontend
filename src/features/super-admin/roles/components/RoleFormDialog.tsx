import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Modal, Select, TextField } from "@/components/ui";
import { useRoleText } from "@/features/roles";
import type { NewRoleValues, Role } from "@/features/roles";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";

interface RoleFormDialogProps {
  /** "create" = a new role (can copy another role's permissions). "edit" = rename a custom role. */
  mode: "create" | "edit";
  initialValues: NewRoleValues;
  /** The roles that can be copied from. */
  roles: Role[];
  onSubmit: (values: NewRoleValues) => Promise<void>;
  onClose: () => void;
}

/**
 * The form for a new role, a copy of a role, or renaming a custom role.
 * The page shows it only while it's open, so it starts fresh every time.
 */
export function RoleFormDialog({
  mode,
  initialValues,
  roles,
  onSubmit,
  onClose,
}: RoleFormDialogProps) {
  const { t } = useTranslation();
  const { roleName } = useRoleText();
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!values.name.trim()) {
      setError(t("roles.form.nameRequired"));
      return;
    }
    setError("");
    setIsSaving(true);
    try {
      await onSubmit(values);
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      title={
        mode === "create" ? t("roles.form.newTitle") : t("roles.form.editTitle")
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <TextField
          id="role-name"
          label={t("roles.form.name")}
          placeholder={t("roles.form.namePlaceholder")}
          value={values.name}
          onChange={(event) =>
            setValues({ ...values, name: event.target.value })
          }
          autoFocus
        />
        <TextField
          id="role-description"
          label={t("roles.form.description")}
          placeholder={t("roles.form.descriptionPlaceholder")}
          value={values.description}
          onChange={(event) =>
            setValues({ ...values, description: event.target.value })
          }
        />
        {mode === "create" && (
          <Select
            id="role-copy-from"
            label={t("roles.form.copyFrom")}
            hint={t("roles.form.copyHint")}
            value={values.copyFromRoleId}
            onChange={(event) =>
              setValues({ ...values, copyFromRoleId: event.target.value })
            }
            options={[
              { value: "", label: t("roles.form.startEmpty") },
              ...roles
                // Facility Admin's full access can't be copied as a list of permissions.
                .filter((role) => !role.hasFullAccess)
                .map((role) => ({ value: role.id, label: roleName(role) })),
            ]}
          />
        )}

        {error && <Alert variant="error">{error}</Alert>}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {mode === "create" ? t("roles.form.create") : t("roles.form.save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
