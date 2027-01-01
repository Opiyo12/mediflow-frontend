import { useState } from "react";
import type { FormEvent } from "react";
import { Siren } from "lucide-react";
import { Alert, Button, Modal, RadioButtons, TextField } from "@/components/ui";
import type { Sex } from "@/features/facility/patients";
import { InfectionScreening, visitsApi } from "@/features/facility/visits";
import type {
  ArrivalMode,
  InfectionSign,
  VisitSummary,
} from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { ARRIVAL_MODES } from "../constants";

const SEXES: Sex[] = ["unknown", "female", "male"];

const EMPTY = {
  arrivalMode: "walk_in" as ArrivalMode,
  reasonForVisit: "",
  infectionSigns: [] as InfectionSign[],
  sex: "unknown" as Sex,
  ageYears: "",
  firstName: "",
  lastName: "",
};

/**
 * Emergency quick registration (BR-EMG-01, 02). Every field is optional:
 * "Register" works straight away, and the patient is on the board within
 * seconds as a temporary record (alias EMG-2026-0001). The full registration
 * is done after stabilisation.
 */
export function QuickRegisterDialog({
  isOpen,
  onClose,
  onRegistered,
}: {
  isOpen: boolean;
  onClose: () => void;
  onRegistered: (visit: VisitSummary) => void;
}) {
  const { t } = useTranslation();
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function change(patch: Partial<typeof EMPTY>) {
    setValues((current) => ({ ...current, ...patch }));
  }

  function close() {
    if (isSaving) return;
    setValues(EMPTY);
    setError("");
    onClose();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return; // one patient, one record: no double submit
    setIsSaving(true);
    setError("");
    try {
      const age = values.ageYears.trim();
      const visit = await visitsApi.quickRegister({
        firstName: values.firstName,
        lastName: values.lastName,
        sex: values.sex,
        ageYears: age === "" ? null : Number(age),
        arrivalMode: values.arrivalMode,
        reasonForVisit: values.reasonForVisit,
        infectionSigns: values.infectionSigns,
      });
      setValues(EMPTY);
      onRegistered(visit);
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={t("emergency.quick.title")}
      onClose={close}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-sm text-fg-muted">
          {t("emergency.quick.description")}
        </p>

        <RadioButtons
          id="quick-arrival"
          label={t("emergency.field.arrivalMode")}
          options={ARRIVAL_MODES.map((mode) => ({
            value: mode,
            label: t(`emergency.arrival.${mode}`),
          }))}
          value={values.arrivalMode}
          onChange={(arrivalMode) => change({ arrivalMode })}
        />
        <TextField
          id="quick-reason"
          label={t("emergency.field.reasonForVisit")}
          placeholder={t("emergency.field.reasonPlaceholder")}
          value={values.reasonForVisit}
          onChange={(event) => change({ reasonForVisit: event.target.value })}
          maxLength={200}
          autoComplete="off"
        />
        <InfectionScreening
          id="quick-infection"
          signs={values.infectionSigns}
          onChange={(infectionSigns) => change({ infectionSigns })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <RadioButtons
            id="quick-sex"
            label={t("patients.field.sex")}
            options={SEXES.map((sex) => ({
              value: sex,
              label: t(`patients.sex.${sex}`),
            }))}
            value={values.sex}
            onChange={(sex) => change({ sex })}
          />
          <TextField
            id="quick-age"
            label={t("emergency.field.estimatedAge")}
            hint={t("emergency.field.estimatedAgeHint")}
            type="number"
            inputMode="numeric"
            min={0}
            max={120}
            value={values.ageYears}
            onChange={(event) => change({ ageYears: event.target.value })}
          />
        </div>
        <fieldset className="rounded-lg border border-line p-4">
          <legend className="px-1 text-sm font-medium text-fg">
            {t("emergency.quick.nameIfKnown")}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="quick-firstName"
              label={t("patients.field.firstName")}
              value={values.firstName}
              onChange={(event) => change({ firstName: event.target.value })}
              maxLength={50}
              autoComplete="off"
            />
            <TextField
              id="quick-lastName"
              label={t("patients.field.lastName")}
              value={values.lastName}
              onChange={(event) => change({ lastName: event.target.value })}
              maxLength={50}
              autoComplete="off"
            />
          </div>
        </fieldset>

        {error && <Alert variant="error">{error}</Alert>}

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            <Siren className="size-4" aria-hidden="true" />
            {t("emergency.quick.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
