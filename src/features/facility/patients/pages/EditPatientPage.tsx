import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { RefreshCw } from "lucide-react";
import { UnsavedChangesGuard } from "@/components/forms/UnsavedChangesGuard";
import { Alert, Button, LoadingState, PageHeader } from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { hasErrors } from "@/lib/validation";
import { patientsApi } from "../api/patientsApi";
import { PatientFormLayout } from "../components/PatientFormLayout";
import type { Patient } from "../types";
import {
  hasFormChanged,
  toFormValues,
  toPatientInput,
  validatePatientForm,
} from "../utils/patientForm";
import type {
  PatientFormErrors,
  PatientFormValues,
} from "../utils/patientForm";
import { getPatientRecordUrl } from "../utils/patientLinks";
import { getFormalName } from "../utils/patientName";

/** Loads the patient, then shows the form filled in with their demographics. */
export function EditPatientPage() {
  const { patientId = "" } = useParams();
  const { t } = useTranslation();
  const {
    data: patient,
    error,
    reload,
  } = useApiData(() => patientsApi.getPatient(patientId), [patientId]);

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!patient) return <LoadingState label={t("patients.loadingOne")} />;
  // A new version of the record (after "Load the latest version") starts a fresh form.
  return (
    <EditPatientForm
      key={patient.updatedAt}
      patient={patient}
      onReload={reload}
    />
  );
}

function EditPatientForm({
  patient,
  onReload,
}: {
  patient: Patient;
  onReload: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [initialValues] = useState(() => toFormValues(patient));
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<PatientFormErrors>({});
  const [saveError, setSaveError] = useState("");
  const [hasConflict, setHasConflict] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const recordUrl = getPatientRecordUrl(patient.id);

  // Leave only once saved, so the unsaved-changes guard is already off.
  useEffect(() => {
    if (isSaved) navigate(recordUrl, { state: { saved: true } });
  }, [isSaved, navigate, recordUrl]);

  function update(changes: Partial<PatientFormValues>) {
    const newValues = { ...values, ...changes };
    setValues(newValues);
    if (hasErrors(errors)) setErrors(validatePatientForm(newValues, t));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const newErrors = validatePatientForm(values, t);
    setErrors(newErrors);
    if (hasErrors(newErrors)) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }

    setIsSaving(true);
    setSaveError("");
    setHasConflict(false);
    try {
      // The version opened goes along (BR-REG-14).
      await patientsApi.updatePatient(
        patient.id,
        toPatientInput(values),
        patient.updatedAt,
      );
      setIsSaved(true);
    } catch (error) {
      setSaveError(getErrorMessage(error));
      setHasConflict(isConflictError(error));
      setIsSaving(false);
    }
  }

  return (
    <>
      <title>{`${t("patients.edit")} | MediFlow`}</title>
      <PageHeader
        title={t("patients.editTitle", { name: getFormalName(patient) })}
        description={patient.mrn}
        backLink={{ to: recordUrl, label: getFormalName(patient) }}
      />
      <PatientFormLayout
        values={values}
        errors={errors}
        onChange={update}
        onSubmit={submit}
        onCancel={() => navigate(recordUrl)}
        submitLabel={t("patients.saveChanges")}
        isSaving={isSaving}
        mrn={patient.mrn}
        notice={
          saveError && (
            <Alert variant="error">
              <p>{saveError}</p>
              {hasConflict && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onReload}
                  className="mt-2"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  {t("patients.loadLatest")}
                </Button>
              )}
            </Alert>
          )
        }
      />
      {/* BR-REG-15 */}
      <UnsavedChangesGuard
        hasChanges={!isSaved && hasFormChanged(values, initialValues)}
      />
    </>
  );
}
