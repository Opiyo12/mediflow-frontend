import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Modal, Select, TextArea } from "@/components/ui";
import { getFormalName } from "@/features/facility/patients";
import { visitsApi } from "@/features/facility/visits";
import type { VisitOutcome, VisitSummary } from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { VISIT_OUTCOMES } from "../constants";

/** BR-EMG-08: these outcomes need a note (where to, or what happened). */
const NEEDS_NOTE: VisitOutcome[] = ["referred", "died"];

/**
 * Ends an emergency visit with its outcome (BR-EMG-08).
 * "Left without being seen" is only offered before treatment starts.
 */
export function CloseVisitDialog({
  visit,
  onClose,
  onClosed,
}: {
  visit: VisitSummary | null;
  onClose: () => void;
  onClosed: (visit: VisitSummary) => void;
}) {
  const { t } = useTranslation();
  const [outcome, setOutcome] = useState<VisitOutcome | "">("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ outcome?: string; note?: string }>({});
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const outcomes = VISIT_OUTCOMES.filter(
    (item) =>
      item !== "left_without_being_seen" || visit?.status !== "in_treatment",
  );

  function close() {
    if (isSaving) return;
    setOutcome("");
    setNote("");
    setErrors({});
    setSaveError("");
    onClose();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!visit || isSaving) return;
    const found: typeof errors = {};
    if (outcome === "") found.outcome = t("emergency.error.outcomeRequired");
    if (outcome !== "" && NEEDS_NOTE.includes(outcome) && !note.trim()) {
      found.note = t("emergency.error.noteRequired");
    }
    setErrors(found);
    if (Object.keys(found).length > 0 || outcome === "") return;

    setIsSaving(true);
    setSaveError("");
    try {
      const closed = await visitsApi.closeVisit(
        visit.id,
        { outcome, note },
        visit.updatedAt,
      );
      setOutcome("");
      setNote("");
      onClosed(closed);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen={visit !== null}
      title={t("emergency.close.title")}
      onClose={close}
    >
      {visit && (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <p className="text-sm text-fg-muted">
            {t("emergency.close.description", {
              name: getFormalName(visit.patient),
              visitNumber: visit.visitNumber,
            })}
          </p>
          <Select
            id="close-outcome"
            label={t("emergency.field.outcome")}
            isRequired
            placeholder={t("patients.choose")}
            options={outcomes.map((item) => ({
              value: item,
              label: t(`emergency.outcome.${item}`),
            }))}
            value={outcome}
            onChange={(event) =>
              setOutcome(event.target.value as VisitOutcome | "")
            }
            error={errors.outcome}
          />
          <TextArea
            id="close-note"
            label={t("emergency.field.outcomeNote")}
            hint={t("emergency.field.outcomeNoteHint")}
            isRequired={outcome !== "" && NEEDS_NOTE.includes(outcome)}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            error={errors.note}
          />
          {saveError && <Alert variant="error">{saveError}</Alert>}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={close} disabled={isSaving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {t("emergency.close.submit")}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
