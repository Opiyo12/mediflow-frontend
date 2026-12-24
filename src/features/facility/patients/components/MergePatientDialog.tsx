import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Alert, Button, Checkbox, Modal, TextArea } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { patientsApi } from "../api/patientsApi";
import { usePatientText } from "../hooks/usePatientText";
import { MERGE_REASON_MIN_LENGTH } from "../registrationRules";
import type { Patient } from "../types";
import { getAge } from "../utils/age";
import { getFormalName } from "../utils/patientName";
import { PatientPicker } from "./PatientPicker";

/** An estimated age this far from the record's real age is worth a second look. */
const AGE_GAP_WARNING_YEARS = 10;

/** Why the two records might not be the same person. */
function getMismatches(source: Patient, target: Patient): ("sex" | "age")[] {
  const found: ("sex" | "age")[] = [];
  if (source.sex !== "unknown" && source.sex !== target.sex) found.push("sex");
  if (
    source.dateOfBirth !== "" &&
    Math.abs(getAge(source.dateOfBirth) - getAge(target.dateOfBirth)) >
      AGE_GAP_WARNING_YEARS
  ) {
    found.push("age");
  }
  return found;
}

/**
 * Merges a temporary emergency record into the patient's confirmed record
 * (BR-EMG-10). Needs a reason and a confirmed identity check; differences in
 * sex or age are pointed out first. Can't be undone from the screen.
 */
export function MergePatientDialog({
  source,
  isOpen,
  onClose,
  onMerged,
}: {
  source: Patient;
  isOpen: boolean;
  onClose: () => void;
  onMerged: (target: Patient) => void;
}) {
  const { t } = useTranslation();
  const { ageAndSex } = usePatientText();
  const [target, setTarget] = useState<Patient | null>(null);
  const [reason, setReason] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [errors, setErrors] = useState<{ reason?: string; check?: string }>({});
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function close() {
    if (isSaving) return;
    setTarget(null);
    setReason("");
    setIsChecked(false);
    setErrors({});
    setSaveError("");
    onClose();
  }

  async function merge() {
    if (!target || isSaving) return;
    const found: typeof errors = {};
    if (reason.trim().length < MERGE_REASON_MIN_LENGTH) {
      found.reason = t("patients.merge.error.reason", {
        min: MERGE_REASON_MIN_LENGTH,
      });
    }
    if (!isChecked) found.check = t("patients.merge.checkRequired");
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    setSaveError("");
    try {
      const merged = await patientsApi.mergePatient(
        source.id,
        target.id,
        reason,
        source.updatedAt,
      );
      onMerged(merged);
    } catch (error) {
      setSaveError(
        isConflictError(error)
          ? t("patients.error.changedMeanwhile")
          : getErrorMessage(error),
      );
      setIsSaving(false);
    }
  }

  const mismatches = target ? getMismatches(source, target) : [];

  return (
    <Modal
      isOpen={isOpen}
      title={t("patients.merge.title")}
      onClose={close}
      size="lg"
    >
      <div className="space-y-5">
        <p className="text-sm text-fg-muted">
          {t("patients.merge.description", { alias: source.temporaryAlias })}
        </p>

        <PatientPicker
          id="merge-search"
          selectedId={target?.id ?? ""}
          onSelect={(picked) => {
            setTarget(picked);
            setSaveError("");
          }}
          canPick={(patient) =>
            patient.identityStatus === "confirmed" && patient.id !== source.id
          }
        />

        {target && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <RecordBox
                label={t("patients.merge.from")}
                name={getFormalName(source)}
                mrn={source.mrn}
                details={ageAndSex(source)}
              />
              <RecordBox
                label={t("patients.merge.into")}
                name={getFormalName(target)}
                mrn={target.mrn}
                details={ageAndSex(target)}
              />
            </div>

            {mismatches.length > 0 && (
              <div className="flex items-start gap-3 rounded-lg bg-warning-soft p-3 text-sm text-fg">
                <TriangleAlert
                  className="mt-0.5 size-4 shrink-0 text-warning"
                  aria-hidden="true"
                />
                <ul className="space-y-1">
                  {mismatches.map((item) => (
                    <li key={item}>{t(`patients.merge.mismatch.${item}`)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-lg border border-line p-3 text-sm">
              <p className="font-medium text-fg">
                {t("patients.merge.whatHappens")}
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-fg-muted">
                <li>{t("patients.merge.effect.visits")}</li>
                <li>{t("patients.merge.effect.allergies")}</li>
                <li>
                  {t("patients.merge.effect.kept", {
                    alias: source.temporaryAlias,
                  })}
                </li>
              </ul>
            </div>

            <TextArea
              id="merge-reason"
              label={t("patients.merge.reason")}
              hint={t("patients.merge.reasonHint")}
              isRequired
              rows={2}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              error={errors.reason}
            />
            <div>
              <Checkbox
                id="merge-check"
                label={t("patients.merge.check")}
                checked={isChecked}
                onChange={(event) => setIsChecked(event.target.checked)}
              />
              {errors.check && (
                <p className="mt-1 text-sm text-danger">{errors.check}</p>
              )}
            </div>
          </>
        )}

        {saveError && <Alert variant="error">{saveError}</Alert>}

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="danger"
            onClick={merge}
            isLoading={isSaving}
            disabled={!target}
          >
            {t("patients.merge.submit")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function RecordBox({
  label,
  name,
  mrn,
  details,
}: {
  label: string;
  name: string;
  mrn: string;
  details: string;
}) {
  return (
    <div className="rounded-lg border border-line bg-muted/40 p-3">
      <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">
        {label}
      </p>
      <p className="mt-1 font-semibold text-fg">{name}</p>
      <p className="text-xs text-fg-muted">
        <span className="font-mono">{mrn}</span> · {details}
      </p>
    </div>
  );
}
