import { useState } from "react";
import { Alert, Button } from "@/components/ui";
import {
  checkPregnancy,
  PregnancyChip,
  PregnancyFields,
  visitsApi,
} from "@/features/facility/visits";
import type { PregnancyStatus, VisitDetails } from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/errors";

/**
 * The pregnancy check before signing (BR-PRG-04), for women aged 10-55:
 * when triage didn't record it (or it changed), the clinician asks in
 * private and records it here, for this visit.
 */
export function PregnancyCheck({
  visit,
  error,
  onRecorded,
}: {
  visit: VisitDetails;
  error?: string;
  onRecorded: () => void;
}) {
  const { t } = useTranslation();
  const isMissing = visit.pregnancy === null;
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState<PregnancyStatus | "">(
    visit.pregnancy?.status ?? "",
  );
  const [weeks, setWeeks] = useState(visit.pregnancy?.weeks?.toString() ?? "");
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    if (isSaving) return;
    const text = weeks.trim().replace(",", ".");
    const input = {
      status,
      weeks: status === "pregnant" && text !== "" ? Number(text) : null,
    };
    const problem = checkPregnancy(input, true);
    if (problem) {
      setSaveError(t(problem));
      return;
    }
    setIsSaving(true);
    setSaveError("");
    try {
      await visitsApi.recordPregnancy(visit.id, input, visit.updatedAt);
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
      id="consultation-pregnancy"
      tabIndex={-1}
      className={cn(
        "space-y-3 rounded-lg border p-4",
        isMissing ? "border-warning bg-warning-soft" : "border-line",
      )}
      data-pregnancy-status={visit.pregnancy?.status ?? "missing"}
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <PregnancyChip patient={visit.patient} pregnancy={visit.pregnancy} />
        </div>
        {!isEditing && (
          <Button
            size="sm"
            variant={isMissing ? "primary" : "secondary"}
            onClick={() => setIsEditing(true)}
          >
            {isMissing ? t("pregnancy.record") : t("pregnancy.update")}
          </Button>
        )}
      </div>
      {error && !isEditing && <p className="text-sm text-danger">{error}</p>}

      {isEditing && (
        <div className="space-y-3">
          <PregnancyFields
            id="pregnancy-edit"
            status={status}
            weeks={weeks}
            hint={t("pregnancy.hintConsultation")}
            onChange={(patch) => {
              if (patch.status !== undefined) setStatus(patch.status);
              if (patch.weeks !== undefined) setWeeks(patch.weeks);
            }}
          />
          {saveError && <Alert variant="error">{saveError}</Alert>}
          <div className="flex gap-2">
            <Button size="sm" onClick={save} isLoading={isSaving}>
              {t("pregnancy.save")}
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
