import { useState } from "react";
import { FileSignature } from "lucide-react";
import { Alert, Button, Card, TextArea } from "@/components/ui";
import { ADDENDUM_MIN_LENGTH, visitsApi } from "@/features/facility/visits";
import type { Consultation } from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { formatDateTimeIn } from "@/lib/format";

/**
 * A consultation that can't be edited here: a signed one (BR-OPD-10), or a
 * draft seen by someone who doesn't write consultations. Signed notes take
 * addenda from clinicians.
 */
export function ConsultationView({
  consultation,
  canAddAddendum,
  onChanged,
}: {
  consultation: Consultation;
  canAddAddendum: boolean;
  onChanged: () => void;
}) {
  const { t, language } = useTranslation();
  const isSigned = consultation.status === "signed";

  /** One labelled block of text; empty ones say so. */
  function section(label: string, text: string) {
    return (
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
          {label}
        </h3>
        <p className="mt-1 text-sm whitespace-pre-wrap text-fg">
          {text || "—"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card
        title={t("opd.consultation.notes")}
        description={
          isSigned
            ? t("opd.consultation.signedBy", {
                name: consultation.signedBy,
                time: formatDateTimeIn(consultation.signedAt!, language),
              })
            : t("opd.consultation.draftBy", {
                name: consultation.startedBy,
                time: formatDateTimeIn(consultation.updatedAt, language),
              })
        }
      >
        <div
          className="space-y-5"
          data-consultation-status={consultation.status}
        >
          {section(
            t("opd.field.presentingComplaint"),
            consultation.presentingComplaint,
          )}
          {section(t("opd.field.history"), consultation.history)}
          {section(t("opd.field.examination"), consultation.examination)}
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
              {t("opd.field.diagnoses")}
            </h3>
            {consultation.diagnoses.length === 0 ? (
              <p className="mt-1 text-sm text-fg">—</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {consultation.diagnoses.map((item) => (
                  <li key={item.code} className="text-sm text-fg">
                    <span className="font-mono">{item.code}</span>{" "}
                    {item.description}{" "}
                    <span className="text-xs text-fg-muted">
                      ({item.isPrimary && `${t("opd.diagnosis.primary")}, `}
                      {t(`opd.diagnosis.${item.certainty}`)})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {section(t("opd.field.plan"), consultation.plan)}
          {section(
            t("opd.field.disposition"),
            consultation.disposition
              ? [
                  t(`emergency.outcome.${consultation.disposition}`),
                  consultation.dispositionNote,
                  consultation.followUpDate &&
                    t("opd.followUpDate", { date: consultation.followUpDate }),
                ]
                  .filter(Boolean)
                  .join(" · ")
              : "",
          )}
        </div>
      </Card>

      {isSigned && (
        <Card
          title={t("opd.addendum.title")}
          description={t("opd.addendum.hint")}
        >
          <div className="space-y-4">
            {consultation.addenda.length === 0 ? (
              <p className="text-sm text-fg-muted">{t("opd.addendum.none")}</p>
            ) : (
              <ul className="space-y-3">
                {consultation.addenda.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-line px-3 py-2"
                    data-addendum
                  >
                    <p className="text-sm whitespace-pre-wrap text-fg">
                      {item.text}
                    </p>
                    <p className="mt-1 text-xs text-fg-muted">
                      {formatDateTimeIn(item.addedAt, language)} ·{" "}
                      {item.addedBy}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {canAddAddendum && (
              <AddendumForm
                // Starts empty again after each addendum.
                key={consultation.updatedAt}
                consultation={consultation}
                onAdded={onChanged}
              />
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

function AddendumForm({
  consultation,
  onAdded,
}: {
  consultation: Consultation;
  onAdded: () => void;
}) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [hasConflict, setHasConflict] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function add() {
    if (isSaving) return;
    if (text.trim().length < ADDENDUM_MIN_LENGTH) {
      setError(t("opd.rule.addendum", { min: ADDENDUM_MIN_LENGTH }));
      return;
    }
    setIsSaving(true);
    setError("");
    setHasConflict(false);
    try {
      await visitsApi.addAddendum(
        consultation.visitId,
        text,
        consultation.updatedAt,
      );
      onAdded();
    } catch (addError) {
      setHasConflict(isConflictError(addError));
      setError(getErrorMessage(addError));
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <TextArea
        id="addendum-text"
        label={t("opd.addendum.new")}
        rows={3}
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={2000}
      />
      {error && (
        <Alert variant="error">
          {error}
          {hasConflict && (
            <div className="mt-2">
              <Button size="sm" variant="secondary" onClick={onAdded}>
                {t("patients.loadLatest")}
              </Button>
            </div>
          )}
        </Alert>
      )}
      <Button size="sm" onClick={add} isLoading={isSaving}>
        <FileSignature className="size-4" aria-hidden="true" />
        {t("opd.addendum.add")}
      </Button>
    </div>
  );
}
