import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { UnsavedChangesGuard } from "@/components/forms/UnsavedChangesGuard";
import { Alert, PageHeader } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { hasErrors } from "@/lib/validation";
import { patientsApi } from "../api/patientsApi";
import { ExistingRecordsDialog } from "../components/ExistingRecordsDialog";
import type { ExistingRecords } from "../components/ExistingRecordsDialog";
import { PatientFormLayout } from "../components/PatientFormLayout";
import { RegistrationDone } from "../components/RegistrationDone";
import type { Patient } from "../types";
import {
  EMPTY_PATIENT_FORM,
  hasFormChanged,
  prefillFromSearch,
  toPatientInput,
  validatePatientForm,
} from "../utils/patientForm";
import type {
  PatientFormErrors,
  PatientFormValues,
} from "../utils/patientForm";

/**
 * Register a new patient, the way hospital registration desks work
 * (rules: ../registrationRules.ts):
 *   1. the patients list was searched first; what was typed comes along (?q=...) (BR-REG-01);
 *   2. fill in the form: fields marked * are required;
 *   3. MediFlow looks for existing records: the same ID document is refused,
 *      potential duplicates are shown with the reason (BR-REG-07, 12);
 *   4. save: the server checks everything again and gives the MRN (BR-REG-13, 18);
 *   5. issue the patient card.
 */
export function RegisterPatientPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { workspace } = useWorkspace();
  const search = searchParams.get("q") ?? "";

  // A new patient lives where the facility is, unless told otherwise.
  const startValues = (searchText: string): PatientFormValues =>
    prefillFromSearch(
      {
        ...EMPTY_PATIENT_FORM,
        town: workspace.facility.address.city,
        district: workspace.facility.address.region,
        country: workspace.facility.address.country,
      },
      searchText,
    );

  const [initialValues, setInitialValues] = useState(() => startValues(search));
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<PatientFormErrors>({});
  const [existing, setExisting] = useState<ExistingRecords | null>(null);
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [registered, setRegistered] = useState<Patient | null>(null);

  function update(changes: Partial<PatientFormValues>) {
    const newValues = { ...values, ...changes };
    setValues(newValues);
    if (hasErrors(errors)) setErrors(validatePatientForm(newValues, t));
  }

  async function save(afterReview: boolean) {
    setIsSaving(true);
    setSaveError("");
    try {
      const input = toPatientInput(values);
      if (!afterReview) {
        const found = await patientsApi.checkForExistingRecords(input);
        if (found.sameIdRecord || found.potentialDuplicates.length > 0) {
          setExisting(found);
          return;
        }
      }
      const patient = await patientsApi.registerPatient(input);
      setExisting(null);
      setRegistered(patient);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setExisting(null);
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return; // a double click must not register twice
    const newErrors = validatePatientForm(values, t);
    setErrors(newErrors);
    if (hasErrors(newErrors)) {
      // Take the clerk to the first mistake.
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    save(false);
  }

  function startOver() {
    const fresh = startValues("");
    navigate(ROUTES.newPatient, { replace: true });
    setInitialValues(fresh);
    setValues(fresh);
    setErrors({});
    setSaveError("");
    setRegistered(null);
  }

  const backLink = { to: ROUTES.patients, label: t("patients.title") };

  if (registered) {
    return (
      <>
        <title>{`${t("patients.done.title")} | MediFlow`}</title>
        <PageHeader title={t("patients.register")} backLink={backLink} />
        <RegistrationDone patient={registered} onRegisterAnother={startOver} />
      </>
    );
  }

  return (
    <>
      <title>{`${t("patients.register")} | MediFlow`}</title>
      <PageHeader
        title={t("patients.register")}
        description={t("patients.registerDescription")}
        backLink={backLink}
      />

      <PatientFormLayout
        values={values}
        errors={errors}
        onChange={update}
        onSubmit={submit}
        onCancel={() => navigate(ROUTES.patients)}
        submitLabel={t("patients.registerSubmit")}
        isSaving={isSaving && existing === null}
        notice={
          <>
            {search && (
              <Alert variant="info">
                {t("patients.prefilled", { search })}
              </Alert>
            )}
            {saveError && <Alert variant="error">{saveError}</Alert>}
          </>
        }
      />

      <ExistingRecordsDialog
        found={existing}
        onClose={() => setExisting(null)}
        onRegisterAnyway={() => save(true)}
        isSaving={isSaving}
      />

      {/* BR-REG-15 */}
      <UnsavedChangesGuard hasChanges={hasFormChanged(values, initialValues)} />
    </>
  );
}
