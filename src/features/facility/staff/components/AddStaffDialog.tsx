import { useState } from "react";
import type { FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import {
  Alert,
  Button,
  DetailList,
  Modal,
  Select,
  TextField,
} from "@/components/ui";
import type { FacilityRole } from "@/features/auth";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { hasErrors, validateEmail, validateRequired } from "@/lib/validation";
import { staffApi } from "../api/staffApi";
import type { AddStaffResult, NewStaffValues } from "../types";

interface AddStaffDialogProps {
  isOpen: boolean;
  /** The roles the signed-in person may give. */
  roles: FacilityRole[];
  onClose: () => void;
  /** Called after someone was added, to reload the list. */
  onAdded: () => void;
}

const EMPTY_VALUES: NewStaffValues = { fullName: "", email: "", role: "" };

/**
 * Adds a person to the facility.
 * If their email already has a MediFlow account (e.g. they work at another
 * facility too), that account is linked and they keep their password.
 */
export function AddStaffDialog({
  isOpen,
  roles,
  onClose,
  onAdded,
}: AddStaffDialogProps) {
  const { t } = useTranslation();
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<AddStaffResult | null>(null);

  function validate(newValues: NewStaffValues) {
    return {
      fullName: validateRequired(
        newValues.fullName,
        t("staff.add.fullName"),
        t,
      ),
      email: validateEmail(newValues.email, t),
      role: newValues.role === "" ? t("staff.add.roleRequired") : undefined,
    };
  }

  function update(changes: Partial<NewStaffValues>) {
    const newValues = { ...values, ...changes };
    setValues(newValues);
    if (hasErrors(errors)) setErrors(validate(newValues));
  }

  function close() {
    setValues(EMPTY_VALUES);
    setErrors({});
    setSaveError("");
    setResult(null);
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const newErrors = validate(values);
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    setIsSaving(true);
    setSaveError("");
    try {
      setResult(await staffApi.addStaff(values));
      onAdded();
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  // After saving: who was added, and how they sign in.
  if (result) {
    return (
      <Modal isOpen={isOpen} title={t("staff.add.doneTitle")} onClose={close}>
        <div className="space-y-4 text-sm">
          <p className="flex items-center gap-2 font-medium text-success">
            <CircleCheck className="size-5" aria-hidden="true" />
            {t("staff.add.done", {
              name: result.member.fullName,
              role: t(`role.${result.member.role}`),
            })}
          </p>
          <DetailList
            items={[
              { label: t("staff.add.email"), value: result.member.email },
              {
                label: t("staff.add.password"),
                value: result.temporaryPassword ? (
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono">
                    {result.temporaryPassword}
                  </code>
                ) : (
                  t("staff.add.existingPassword")
                ),
              },
            ]}
          />
          {result.temporaryPassword && (
            <Alert variant="info">{t("staff.add.shareNote")}</Alert>
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={close}>{t("common.done")}</Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} title={t("staff.add.title")} onClose={close}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField
          id="staff-name"
          label={t("staff.add.fullName")}
          placeholder={t("staff.add.fullNamePlaceholder")}
          value={values.fullName}
          onChange={(event) => update({ fullName: event.target.value })}
          error={errors.fullName}
        />
        <TextField
          id="staff-email"
          label={t("staff.add.email")}
          type="email"
          placeholder="name@facility.com"
          hint={t("staff.add.emailHint")}
          value={values.email}
          onChange={(event) => update({ email: event.target.value })}
          error={errors.email}
        />
        <Select
          id="staff-role"
          label={t("staff.add.role")}
          placeholder={t("staff.add.rolePlaceholder")}
          options={roles.map((role) => ({
            value: role,
            label: t(`role.${role}`),
          }))}
          value={values.role}
          onChange={(event) =>
            update({ role: event.target.value as FacilityRole })
          }
          error={errors.role}
        />

        {saveError && <Alert variant="error">{saveError}</Alert>}

        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={close}
            disabled={isSaving}
          >
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {t("staff.add.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
