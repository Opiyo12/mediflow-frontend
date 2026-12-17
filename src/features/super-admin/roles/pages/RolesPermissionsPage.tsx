import { useState } from "react";
import { useSearchParams } from "react-router";
import { Info, Plus } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  LoadingState,
  PageHeader,
} from "@/components/ui";
import { MODULE_CATALOG, useAvailableModules } from "@/features/modules";
import { countPermissions, togglePermission } from "@/features/roles";
import type {
  NewRoleValues,
  Permission,
  PermissionAction,
  PermissionArea,
} from "@/features/roles";
import { getErrorMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";
import { PermissionMatrix } from "../components/PermissionMatrix";
import { RoleFormDialog } from "../components/RoleFormDialog";
import { RoleHeader } from "../components/RoleHeader";
import { RoleList } from "../components/RoleList";
import { useRoleList } from "../hooks/useRoleList";

/** The role form, when it's open. */
interface OpenForm {
  mode: "create" | "edit";
  initialValues: NewRoleValues;
}

/** How many boxes differ between two lists of permissions. */
function countDifferences(before: Permission[], after: Permission[]) {
  const added = after.filter((item) => !before.includes(item)).length;
  const removed = before.filter((item) => !after.includes(item)).length;
  return added + removed;
}

/**
 * Super admin: the roles every facility starts with, and what each role may do.
 * The chosen role is kept in the URL (?role=doctor), so a role can be linked to.
 */
export function RolesPermissionsPage() {
  const { roles, isLoading, error, createRole, updateRole, deleteRole } =
    useRoleList();
  const availableModules = useAvailableModules();
  const [searchParams, setSearchParams] = useSearchParams();

  // Ticked boxes not saved yet. null = no unsaved changes.
  const [draft, setDraft] = useState<Permission[] | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [openForm, setOpenForm] = useState<OpenForm | null>(null);
  // A role the user clicked while there were unsaved changes ("discard them?").
  const [roleWaiting, setRoleWaiting] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (isLoading && !roles) {
    return <LoadingState label="Loading roles…" />;
  }
  if (error || !roles || roles.length === 0) {
    return <Alert variant="error">{error || "No roles found."}</Alert>;
  }

  const selectedRole =
    roles.find((role) => role.id === searchParams.get("role")) ?? roles[0];
  const firstRoleId = roles[0].id;
  const permissions = draft ?? selectedRole.permissions;
  const changeCount = draft
    ? countDifferences(selectedRole.permissions, draft)
    : 0;

  // Modules switched off for the whole platform (their permissions do nothing for now).
  const offAreas: PermissionArea[] = availableModules.isLoading
    ? []
    : MODULE_CATALOG.filter(
        (module) =>
          !availableModules.modules.some((item) => item.key === module.key),
      ).map((module) => module.key);

  function openRole(roleId: string) {
    setSearchParams({ role: roleId });
    setDraft(null);
    setSaveError("");
    setSavedMessage("");
  }

  function handleSelectRole(roleId: string) {
    if (roleId === selectedRole.id) return;
    if (changeCount > 0) {
      setRoleWaiting(roleId);
    } else {
      openRole(roleId);
    }
  }

  function handleToggle(
    area: PermissionArea,
    action: PermissionAction,
    isAllowed: boolean,
  ) {
    setSavedMessage("");
    setDraft(togglePermission(permissions, area, action, isAllowed));
  }

  async function handleSave() {
    if (!draft) return;
    setIsSaving(true);
    setSaveError("");
    try {
      await updateRole(selectedRole.id, {
        name: selectedRole.name,
        description: selectedRole.description,
        permissions: draft,
      });
      setDraft(null);
      setSavedMessage(
        `${selectedRole.name} permissions saved. They apply to every facility.`,
      );
    } catch (saveFailure) {
      setSaveError(getErrorMessage(saveFailure));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleFormSubmit(values: NewRoleValues) {
    if (openForm?.mode === "create") {
      const role = await createRole(values);
      openRole(role.id);
      setSavedMessage(`${role.name} created. Now choose what it can do.`);
    } else {
      await updateRole(selectedRole.id, {
        name: values.name,
        description: values.description,
        permissions: selectedRole.permissions,
      });
    }
    setOpenForm(null);
  }

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteRole(selectedRole.id);
      setIsDeleteOpen(false);
      openRole(firstRoleId);
    } catch (deleteFailure) {
      setDeleteError(getErrorMessage(deleteFailure));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <title>Roles & Permissions | MediFlow</title>
      <PageHeader
        title="Roles & Permissions"
        description="The roles every facility starts with, and what each role is allowed to do."
        actions={
          <Button
            onClick={() =>
              setOpenForm({
                mode: "create",
                initialValues: {
                  name: "",
                  description: "",
                  copyFromRoleId: "",
                },
              })
            }
          >
            <Plus className="size-4" aria-hidden="true" />
            New role
          </Button>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* Left: the roles */}
        <Card
          title="Roles"
          description={`${roles.length} roles · ${roles.filter((role) => !role.isBuiltIn).length} custom`}
          padded={false}
          className="lg:sticky lg:top-24"
        >
          <div className="p-2">
            <RoleList
              roles={roles}
              selectedRoleId={selectedRole.id}
              onSelect={handleSelectRole}
            />
          </div>
        </Card>

        {/* Right: the chosen role and its permissions */}
        <Card>
          <div
            key={selectedRole.id}
            className="space-y-5 motion-safe:animate-fade-in"
          >
            <RoleHeader
              role={selectedRole}
              permissionCount={
                draft ? draft.length : countPermissions(selectedRole)
              }
              onEditDetails={() =>
                setOpenForm({
                  mode: "edit",
                  initialValues: {
                    name: selectedRole.name,
                    description: selectedRole.description,
                    copyFromRoleId: "",
                  },
                })
              }
              onDuplicate={() =>
                setOpenForm({
                  mode: "create",
                  initialValues: {
                    name: `${selectedRole.name} (copy)`,
                    description: selectedRole.description,
                    copyFromRoleId: selectedRole.id,
                  },
                })
              }
              onDelete={() => {
                setDeleteError("");
                setIsDeleteOpen(true);
              }}
            />

            {selectedRole.hasFullAccess ? (
              <Alert variant="info">
                {selectedRole.name} can do everything in their own facility, so
                its permissions can't be changed.
              </Alert>
            ) : (
              <p className="flex items-start gap-2 text-sm text-fg-muted">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Create, Edit, Delete and Approve also give View. A permission
                only works in facilities that have its module switched on.
              </p>
            )}

            {savedMessage && <Alert variant="success">{savedMessage}</Alert>}

            <PermissionMatrix
              permissions={permissions}
              hasFullAccess={selectedRole.hasFullAccess}
              offAreas={offAreas}
              onToggle={handleToggle}
            />
          </div>

          {/* Save bar: sticks to the bottom of the screen while there are unsaved changes */}
          {changeCount > 0 && (
            <div className="sticky bottom-4 z-10 mt-5 rounded-xl border border-line bg-surface p-3 shadow-lg motion-safe:animate-slide-up">
              {saveError && (
                <div className="mb-3">
                  <Alert variant="error">{saveError}</Alert>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="pl-1 text-sm text-fg">
                  <span className="font-semibold">
                    {pluralize(
                      changeCount,
                      "unsaved change",
                      "unsaved changes",
                    )}
                  </span>{" "}
                  <span className="text-fg-muted">to {selectedRole.name}</span>
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setDraft(null);
                      setSaveError("");
                    }}
                    disabled={isSaving}
                  >
                    Discard
                  </Button>
                  <Button onClick={handleSave} isLoading={isSaving}>
                    Save changes
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {openForm && (
        <RoleFormDialog
          mode={openForm.mode}
          initialValues={openForm.initialValues}
          roles={roles}
          onSubmit={handleFormSubmit}
          onClose={() => setOpenForm(null)}
        />
      )}

      <ConfirmDialog
        isOpen={roleWaiting !== null}
        title={`Discard your changes to ${selectedRole.name}?`}
        message="The permissions you ticked or unticked haven't been saved."
        confirmLabel="Discard changes"
        tone="danger"
        onConfirm={() => {
          if (roleWaiting) openRole(roleWaiting);
          setRoleWaiting(null);
        }}
        onClose={() => setRoleWaiting(null)}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title={`Delete the ${selectedRole.name} role?`}
        message="It will no longer be offered to facilities. This can't be undone."
        confirmLabel="Delete role"
        tone="danger"
        isLoading={isDeleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => setIsDeleteOpen(false)}
      />
    </>
  );
}
