import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Modal, RadioButtons, TextField } from "@/components/ui";
import { PatientPicker } from "@/features/facility/patients";
import type { Patient } from "@/features/facility/patients";
import { InfectionScreening, visitsApi } from "@/features/facility/visits";
import type {
  ArrivalMode,
  InfectionSign,
  VisitSummary,
} from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { ARRIVAL_MODES } from "../constants";

/**
 * An emergency visit for a patient who already has a record (BR-EMG-03):
 * find them first, so no second record is made. A patient with an open
 * emergency visit is refused by the server (BR-EMG-04).
 */
export function StartVisitDialog({
  isOpen,
  onClose,
  onStarted,
}: {
  isOpen: boolean;
  onClose: () => void;
  onStarted: (visit: VisitSummary) => void;
}) {
  const { t } = useTranslation();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [arrivalMode, setArrivalMode] = useState<ArrivalMode>("walk_in");
  const [reasonForVisit, setReasonForVisit] = useState("");
  const [infectionSigns, setInfectionSigns] = useState<InfectionSign[]>([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function reset() {
    setPatient(null);
    setArrivalMode("walk_in");
    setReasonForVisit("");
    setInfectionSigns([]);
    setError("");
  }

  function close() {
    if (isSaving) return;
    reset();
    onClose();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!patient || isSaving) return;
    setIsSaving(true);
    setError("");
    try {
      const visit = await visitsApi.startEmergencyVisit(patient.id, {
        arrivalMode,
        reasonForVisit,
        infectionSigns,
      });
      reset();
      onStarted(visit);
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={t("emergency.start.title")}
      onClose={close}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-sm text-fg-muted">
          {t("emergency.start.description")}
        </p>
        <PatientPicker
          id="start-search"
          selectedId={patient?.id ?? ""}
          onSelect={(picked) => {
            setPatient(picked);
            setError("");
          }}
        />
        {patient && (
          <>
            <RadioButtons
              id="start-arrival"
              label={t("emergency.field.arrivalMode")}
              options={ARRIVAL_MODES.map((mode) => ({
                value: mode,
                label: t(`emergency.arrival.${mode}`),
              }))}
              value={arrivalMode}
              onChange={setArrivalMode}
            />
            <TextField
              id="start-reason"
              label={t("emergency.field.reasonForVisit")}
              placeholder={t("emergency.field.reasonPlaceholder")}
              value={reasonForVisit}
              onChange={(event) => setReasonForVisit(event.target.value)}
              maxLength={200}
              autoComplete="off"
            />
            <InfectionScreening
              id="start-infection"
              signs={infectionSigns}
              onChange={setInfectionSigns}
            />
          </>
        )}

        {error && <Alert variant="error">{error}</Alert>}

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving} disabled={!patient}>
            {t("emergency.start.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
