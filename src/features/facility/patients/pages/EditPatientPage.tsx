import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { RefreshCw } from "lucide-react";
import { UnsavedChangesGuard } from "@/components/forms/UnsavedChangesGuard";
import {
  Alert,
  Button,
  LoadingState,
  PageHeader,
  TextArea,
} from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { hasErrors } from "@/lib/validation";
import { patientsApi } from "../api/patientsApi";
import { ExistingRecordsDialog } from "../components/ExistingRecordsDialog";
import type { ExistingRecords } from "../components/ExistingRecordsDialog";
import { PatientFormLayout } from "../components/PatientFormLayout";
import {
  CORRECTION_REASON_MIN_LENGTH,
  diffPatient,
  needsCorrectionReason,
} from "../registrationRules";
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

/**
 * Loads the patient, then shows the form filled in with their demographics.
 * For a temporary emergency record this is "Complete registration" (BR-EMG-11):
 * every registration rule applies, and possible duplicates are shown first.
 */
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
  if (patient.identityStatus === "merged") {
    return (
      <Alert variant="error">
        {t("patients.error.merged", { mrn: patient.mergedInto!.intoMrn })}
      </Alert>
    );
  }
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
  const [existing, setExisting] = useState<ExistingRecords | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const recordUrl = getPatientRecordUrl(patient.id);
  const isCompleting = patient.identityStatus === "temporary";
  // BR-REG-21: a name, sex, date of birth or ID correction must say why.
  const needsReason = needsCorrectionReason(
    diffPatient(patient, toPatientInput(values)),
    isCompleting,
  );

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
    await save(false);
  }

  async function save(isConfirmed: boolean) {
    if (isSaving) return;
    const newErrors = validatePatientForm(values, t);
    setErrors(newErrors);
    if (hasErrors(newErrors)) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    if (needsReason && reason.trim().length < CORRECTION_REASON_MIN_LENGTH) {
      setReasonError(
        t("patients.correction.reasonRequired", {
          min: CORRECTION_REASON_MIN_LENGTH,
        }),
      );
      document.getElementById("correction-reason")?.focus();
      return;
    }
    setReasonError("");

    setIsSaving(true);
    setSaveError("");
    setHasConflict(false);
    const input = toPatientInput(values);
    try {
      // A temporary record may be a patient who already has a record.
      if (isCompleting && !isConfirmed) {
        const found = await patientsApi.checkForExistingRecords(
          input,
          patient.id,
        );
        if (found.sameIdRecord || found.potentialDuplicates.length > 0) {
          setExisting(found);
          setIsSaving(false);
          return;
        }
      }
      // The version opened goes along (BR-REG-14).
      await patientsApi.updatePatient(
        patient.id,
        input,
        patient.updatedAt,
        needsReason ? reason : "",
      );
      setExisting(null);
      setIsSaved(true);
    } catch (error) {
      setExisting(null);
      setSaveError(getErrorMessage(error));
      setHasConflict(isConflictError(error));
      setIsSaving(false);
    }
  }

  return (
    <>
      <title>{`${isCompleting ? t("patients.complete.title") : t("patients.edit")} | MediFlow`}</title>
      <PageHeader
        title={
          isCompleting
            ? t("patients.complete.title")
            : t("patients.editTitle", { name: getFormalName(patient) })
        }
        description={patient.mrn}
        backLink={{ to: recordUrl, label: getFormalName(patient) }}
      />
      <PatientFormLayout
        values={values}
        errors={errors}
        onChange={update}
        onSubmit={submit}
        onCancel={() => navigate(recordUrl)}
        submitLabel={
          isCompleting
            ? t("patients.complete.submit")
            : t("patients.saveChanges")
        }
        isSaving={isSaving}
        mrn={patient.mrn}
        notice={
          (isCompleting || saveError || needsReason) && (
            <div className="space-y-3">
              {isCompleting && (
                <Alert variant="info">
                  {t("patients.complete.notice", {
                    alias: patient.temporaryAlias,
                  })}
                </Alert>
              )}
              {needsReason && (
                <div className="rounded-lg border border-warning/40 bg-warning-soft p-4">
                  <TextArea
                    id="correction-reason"
                    label={t("patients.correction.reason")}
                    hint={t("patients.correction.reasonHint")}
                    isRequired
                    rows={2}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    error={reasonError || undefined}
                  />
                </div>
              )}
              {saveError && (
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
              )}
            </div>
          )
        }
      />
      <ExistingRecordsDialog
        found={existing}
        onClose={() => setExisting(null)}
        onRegisterAnyway={() => save(true)}
        isSaving={isSaving}
        isCompleting
      />
      {/* BR-REG-15 */}
      <UnsavedChangesGuard
        hasChanges={!isSaved && hasFormChanged(values, initialValues)}
      />
    </>
  );
}
