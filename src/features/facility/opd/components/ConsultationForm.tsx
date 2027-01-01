import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { FileSignature, Save } from "lucide-react";
import { UnsavedChangesGuard } from "@/components/forms/UnsavedChangesGuard";
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  RadioButtons,
  TextArea,
  TextField,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import {
  checkConsultationDraft,
  checkConsultationForSigning,
  CONSULTATION_TEXT_MAX_LENGTH,
  daysFromToday,
  FOLLOW_UP_MAX_DAYS,
  needsPregnancyStatus,
  visitsApi,
} from "@/features/facility/visits";
import type {
  Consultation,
  ConsultationField,
  ConsultationInput,
  ConsultationIssue,
  Disposition,
  VisitDetails,
} from "@/features/facility/visits";
import { VisitLabOrders } from "@/features/facility/laboratory";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { AllergyCheck } from "./AllergyCheck";
import { PregnancyCheck } from "./PregnancyCheck";
import { DiagnosisPicker } from "./DiagnosisPicker";

const DISPOSITIONS: Disposition[] = ["discharged", "referred", "admitted"];

/** Only the fields the clinician writes. */
function toInput(consultation: Consultation): ConsultationInput {
  return {
    presentingComplaint: consultation.presentingComplaint,
    history: consultation.history,
    examination: consultation.examination,
    diagnoses: consultation.diagnoses,
    plan: consultation.plan,
    disposition: consultation.disposition,
    followUpDate: consultation.followUpDate,
    dispositionNote: consultation.dispositionNote,
  };
}

/**
 * The clinician's consultation (BR-OPD-08, 09): history, examination,
 * coded diagnoses, plan and disposition. "Save draft" keeps the work at any
 * time; "Sign and close" checks every rule, signs, and ends the visit.
 * Tests ordered here go to the laboratory; signing while results are still
 * to come needs a confirmation (BR-LAB-13).
 *
 * Not a <form>: the test-order dialog inside has its own form, and signing
 * happens only with the Sign button, never with the Enter key.
 */
export function ConsultationForm({
  visit,
  consultation,
  onReload,
}: {
  visit: VisitDetails;
  consultation: Consultation;
  onReload: () => void;
}) {
  const { t, plural } = useTranslation();
  const { can, hasModule } = useWorkspace();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(() => toInput(consultation));
  const [values, setValues] = useState<ConsultationInput>(saved);
  const [version, setVersion] = useState(consultation.updatedAt);
  const [errors, setErrors] = useState<
    Partial<Record<ConsultationField, string>>
  >({});
  const [notice, setNotice] = useState("");
  const [saveError, setSaveError] = useState("");
  const [hasConflict, setHasConflict] = useState(false);
  const [busy, setBusy] = useState<"" | "draft" | "sign">("");
  const [signedNumber, setSignedNumber] = useState("");
  const [pendingResults, setPendingResults] = useState(0);
  const [isConfirmingSign, setIsConfirmingSign] = useState(false);
  const hasLab = hasModule("laboratory") && can("laboratory.view");
  const needsPregnancy = needsPregnancyStatus(visit.patient);
  const onPendingChange = useCallback(
    (count: number) => setPendingResults(count),
    [],
  );

  const hasChanges = JSON.stringify(values) !== JSON.stringify(saved);

  // Leave only once signed, so the unsaved-changes guard is already off.
  useEffect(() => {
    if (signedNumber) {
      navigate(ROUTES.opd, { state: { signed: signedNumber } });
    }
  }, [signedNumber, navigate]);

  function change(patch: Partial<ConsultationInput>) {
    setValues((current) => ({ ...current, ...patch }));
    setNotice("");
  }

  /** Shows the first message of each field, and moves to the first one. */
  function showIssues(issues: ConsultationIssue[]): boolean {
    const found: Partial<Record<ConsultationField, string>> = {};
    for (const issue of issues) {
      found[issue.field] ??= t(issue.message, issue.values);
    }
    setErrors(found);
    const firstField = Object.keys(found)[0];
    if (firstField) {
      document.getElementById(`consultation-${firstField}`)?.focus();
    }
    return firstField !== undefined;
  }

  async function save(kind: "draft" | "sign", confirmPending = false) {
    if (busy) return;
    const issues =
      kind === "sign"
        ? checkConsultationForSigning(
            values,
            visit.patient.allergyStatus,
            needsPregnancy && visit.pregnancy === null,
          )
        : checkConsultationDraft(values);
    if (showIssues(issues)) return;
    // BR-LAB-13: results still to come? Ask first.
    if (kind === "sign" && pendingResults > 0 && !confirmPending) {
      setIsConfirmingSign(true);
      return;
    }
    setIsConfirmingSign(false);

    setBusy(kind);
    setSaveError("");
    setHasConflict(false);
    try {
      if (kind === "sign") {
        await visitsApi.signConsultation(
          visit.id,
          values,
          version,
          confirmPending,
        );
        setSaved(values);
        setSignedNumber(visit.visitNumber);
        return;
      }
      const updated = await visitsApi.saveConsultationDraft(
        visit.id,
        values,
        version,
      );
      setVersion(updated.updatedAt);
      setSaved(values);
      setNotice(t("opd.notice.draftSaved"));
    } catch (error) {
      setHasConflict(isConflictError(error));
      setSaveError(getErrorMessage(error));
    } finally {
      setBusy("");
    }
  }

  /** A long text box for one part of the notes. */
  function notes(
    field: "presentingComplaint" | "history" | "examination" | "plan",
    rows: number,
    isRequired = false,
    hideLabel = false,
  ) {
    return (
      <TextArea
        id={`consultation-${field}`}
        label={t(`opd.field.${field}`)}
        hideLabel={hideLabel}
        hint={t(`opd.field.${field}Hint`)}
        isRequired={isRequired}
        rows={rows}
        maxLength={CONSULTATION_TEXT_MAX_LENGTH}
        value={values[field]}
        onChange={(event) => change({ [field]: event.target.value })}
        error={errors[field]}
      />
    );
  }

  return (
    <div>
      <UnsavedChangesGuard hasChanges={hasChanges && !signedNumber} />
      <div className="space-y-6">
        <Card title={t("opd.consultation.notes")}>
          <div className="space-y-4">
            {notes("presentingComplaint", 2, true)}
            {notes("history", 4)}
            {notes("examination", 4)}
          </div>
        </Card>

        <Card
          title={t("opd.field.diagnoses")}
          description={t("opd.diagnosis.hint")}
        >
          <DiagnosisPicker
            diagnoses={values.diagnoses}
            onChange={(diagnoses) => change({ diagnoses })}
            error={errors.diagnoses}
          />
        </Card>

        {hasLab && (
          <VisitLabOrders
            visitId={visit.id}
            patient={visit.patient}
            canOrder={can("laboratory.create")}
            onPendingChange={onPendingChange}
          />
        )}

        <Card title={t("opd.allergy.title")}>
          <AllergyCheck
            // A new patient version (allergies recorded) starts the panel again.
            key={visit.patient.updatedAt}
            visitId={visit.id}
            patient={visit.patient}
            canRecord
            error={errors.allergyStatus}
            onRecorded={() => {
              setErrors((current) => ({
                ...current,
                allergyStatus: undefined,
              }));
              onReload();
            }}
          />
        </Card>

        {needsPregnancy && (
          <Card title={t("pregnancy.title")}>
            <PregnancyCheck
              // A new visit version (status recorded) starts the panel again.
              key={visit.updatedAt}
              visit={visit}
              error={errors.pregnancy}
              onRecorded={() => {
                setErrors((current) => ({ ...current, pregnancy: undefined }));
                onReload();
              }}
            />
          </Card>
        )}

        <Card title={t("opd.field.plan")}>{notes("plan", 4, false, true)}</Card>

        <Card title={t("opd.field.disposition")}>
          <div className="space-y-4">
            <RadioButtons
              id="consultation-disposition"
              label={t("opd.field.disposition")}
              hideLabel
              options={DISPOSITIONS.map((item) => ({
                value: item,
                label: t(`emergency.outcome.${item}`),
              }))}
              value={values.disposition}
              onChange={(disposition) => change({ disposition })}
              error={errors.disposition}
            />
            {values.disposition === "discharged" && (
              <div className="max-w-xs">
                <TextField
                  id="consultation-followUpDate"
                  label={t("opd.field.followUpDate")}
                  hint={t("opd.field.followUpDateHint", {
                    max: FOLLOW_UP_MAX_DAYS,
                  })}
                  type="date"
                  min={daysFromToday(1)}
                  max={daysFromToday(FOLLOW_UP_MAX_DAYS)}
                  value={values.followUpDate}
                  onChange={(event) =>
                    change({ followUpDate: event.target.value })
                  }
                  error={errors.followUpDate}
                />
              </div>
            )}
            {(values.disposition === "referred" ||
              values.disposition === "admitted") && (
              <TextArea
                id="consultation-dispositionNote"
                label={t(`opd.field.dispositionNote.${values.disposition}`)}
                isRequired
                rows={2}
                maxLength={500}
                value={values.dispositionNote}
                onChange={(event) =>
                  change({ dispositionNote: event.target.value })
                }
                error={errors.dispositionNote}
              />
            )}
          </div>
        </Card>

        {notice && <Alert variant="success">{notice}</Alert>}
        {saveError && (
          <Alert variant="error">
            {saveError}
            {hasConflict && (
              <div className="mt-2">
                <Button size="sm" variant="secondary" onClick={onReload}>
                  {t("patients.loadLatest")}
                </Button>
              </div>
            )}
          </Alert>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => void save("draft")}
            isLoading={busy === "draft"}
            disabled={busy === "sign"}
          >
            <Save className="size-4" aria-hidden="true" />
            {t("opd.saveDraft")}
          </Button>
          <Button
            onClick={() => void save("sign")}
            isLoading={busy === "sign"}
            disabled={busy === "draft"}
          >
            <FileSignature className="size-4" aria-hidden="true" />
            {t("opd.sign")}
          </Button>
        </div>
        <p className="text-right text-xs text-fg-muted">{t("opd.signHint")}</p>
      </div>
      <ConfirmDialog
        isOpen={isConfirmingSign}
        title={t("opd.sign")}
        message={t(`opd.signPending.${plural(pendingResults)}`, {
          count: pendingResults,
        })}
        confirmLabel={t("opd.sign")}
        onConfirm={() => void save("sign", true)}
        onClose={() => setIsConfirmingSign(false)}
      />
    </div>
  );
}
