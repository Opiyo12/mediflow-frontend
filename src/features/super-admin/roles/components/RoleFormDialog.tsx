import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Modal, Select, TextField } from "@/components/ui";
import type { NewRoleValues, Role } from "@/features/roles";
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
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!values.name.trim()) {
      setError("Enter a name for the role.");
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
      title={mode === "create" ? "New role" : "Edit role details"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <TextField
          id="role-name"
          label="Name"
          placeholder="e.g. Radiographer"
          value={values.name}
          onChange={(event) =>
            setValues({ ...values, name: event.target.value })
          }
          autoFocus
        />
        <TextField
          id="role-description"
          label="What does this role do?"
          placeholder="e.g. Takes X-rays and scans"
          value={values.description}
          onChange={(event) =>
            setValues({ ...values, description: event.target.value })
          }
        />
        {mode === "create" && (
          <Select
            id="role-copy-from"
            label="Start with the permissions of"
            hint="You can change every permission afterwards."
            value={values.copyFromRoleId}
            onChange={(event) =>
              setValues({ ...values, copyFromRoleId: event.target.value })
            }
            options={[
              { value: "", label: "No role: start empty" },
              ...roles
                // Facility Admin's full access can't be copied as a list of permissions.
                .filter((role) => !role.hasFullAccess)
                .map((role) => ({ value: role.id, label: role.name })),
            ]}
          />
        )}

        {error && <Alert variant="error">{error}</Alert>}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {mode === "create" ? "Create role" : "Save details"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
