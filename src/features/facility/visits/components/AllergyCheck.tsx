import { useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Alert, Button, RadioButtons, TextArea } from "@/components/ui";
import type { Patient } from "@/features/facility/patients";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/errors";
import { visitsApi } from "../api/visitsApi";

/**
 * The allergy check (BR-REG-11, BR-OPD-09): clinical staff ask the patient
 * and record it here, on the patient's record: the nurse at triage, the
 * clinician in the consultation. A consultation can't be signed while the
 * status is "not recorded". Reception never records allergies.
 */
export function AllergyCheck({
  visitId,
  patient,
  canRecord,
  error,
  onRecorded,
}: {
  visitId: string;
  patient: Patient;
  canRecord: boolean;
  error?: string;
  onRecorded: () => void;
}) {
  const { t } = useTranslation();
  const isUnknown = patient.allergyStatus === "unknown";
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState<"none" | "known">(
    patient.allergyStatus === "known" ? "known" : "none",
  );
  const [allergies, setAllergies] = useState(patient.allergies);
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    if (isSaving) return;
    if (status === "known" && !allergies.trim()) {
      setSaveError(t("patients.rule.allergiesRequired"));
      return;
    }
    setIsSaving(true);
    setSaveError("");
    try {
      await visitsApi.recordAllergies(
        visitId,
        status,
        allergies,
        patient.updatedAt,
      );
      setIsEditing(false);
      onRecorded();
    } catch (recordError) {
      setSaveError(getErrorMessage(recordError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      id="consultation-allergyStatus"
      tabIndex={-1}
      className={cn(
        "space-y-3 rounded-lg border p-4",
        isUnknown ? "border-warning bg-warning-soft" : "border-line",
      )}
      data-allergy-status={patient.allergyStatus}
    >
      <div className="flex flex-wrap items-center gap-3">
        {patient.allergyStatus === "none" ? (
          <ShieldCheck className="size-5 text-success" aria-hidden="true" />
        ) : (
          <ShieldAlert
            className={cn("size-5", isUnknown ? "text-warning" : "text-danger")}
            aria-hidden="true"
          />
        )}
        <p className="min-w-0 flex-1 text-sm text-fg">
          {patient.allergyStatus === "known"
            ? t("opd.allergy.known", { allergies: patient.allergies })
            : t(`opd.allergy.${patient.allergyStatus}`)}
        </p>
        {canRecord && !isEditing && (
          <Button
            size="sm"
            variant={isUnknown ? "primary" : "secondary"}
            onClick={() => setIsEditing(true)}
          >
            {isUnknown ? t("opd.allergy.record") : t("opd.allergy.update")}
          </Button>
        )}
      </div>
      {error && !isEditing && <p className="text-sm text-danger">{error}</p>}

      {isEditing && (
        <div className="space-y-3">
          <RadioButtons
            id="allergy-status"
            label={t("patients.field.allergyStatus")}
            options={[
              { value: "none", label: t("patients.allergyStatus.none") },
              { value: "known", label: t("patients.allergyStatus.known") },
            ]}
            value={status}
            onChange={setStatus}
          />
          {status === "known" && (
            <TextArea
              id="allergy-list"
              label={t("patients.field.allergies")}
              placeholder={t("patients.field.allergiesPlaceholder")}
              isRequired
              rows={2}
              value={allergies}
              onChange={(event) => setAllergies(event.target.value)}
            />
          )}
          {saveError && <Alert variant="error">{saveError}</Alert>}
          <div className="flex gap-2">
            <Button size="sm" onClick={save} isLoading={isSaving}>
              {t("opd.allergy.save")}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
            >
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
