import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Check } from "lucide-react";
import { UnsavedChangesGuard } from "@/components/forms/UnsavedChangesGuard";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  LoadingState,
  PageHeader,
  RadioButtons,
  TextArea,
  TextField,
} from "@/components/ui";
import { getAge, PatientBanner } from "@/features/facility/patients";
import { visitsApi } from "../api/visitsApi";
import { useWorkspace } from "@/features/facility/workspace";
import { AcuityBadge } from "../components/AcuityBadge";
import { AllergyCheck } from "../components/AllergyCheck";
import { InfectionChip } from "../components/InfectionChip";
import { PregnancyChip } from "../components/PregnancyChip";
import { PregnancyFields } from "../components/PregnancyFields";
import { needsPregnancyStatus } from "../pregnancyRules";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { formatDateTimeIn } from "@/lib/format";
import {
  ACUITY_COLOURS,
  AVPU_LEVELS,
  EMERGENCY_SIGNS,
  MOBILITY_LEVELS,
  VERY_URGENT_SIGNS,
} from "../constants";
import {
  ACUITIES,
  ACUITY_TARGET_MINUTES,
  acuityRank,
  checkTriageInput,
  getTriageIssueText,
  isOpen,
  suggestAcuity,
} from "../triageRules";
import type { TriageField } from "../triageRules";
import type { Acuity, VisitDetails } from "../types";
import { emptyTriageForm, toTriageInput } from "../utils/triageForm";
import type { NumberVital, TriageFormValues } from "../utils/triageForm";
import { getBoardUrl } from "../utils/visitLinks";

/** SATS: the adult TEWS is for patients 12 years and older (or taller than 150 cm). */
const ADULT_TEWS_AGE = 12;

/**
 * Triage (or re-triage) of one visit, emergency or outpatient: the same
 * SATS assessment in both departments (BR-TRI, BR-OPD-05).
 */
export function TriagePage() {
  const { visitId = "" } = useParams();
  const { t } = useTranslation();
  const { can } = useWorkspace();
  const {
    data: visit,
    error,
    reload,
  } = useApiData(() => visitsApi.getVisit(visitId), [visitId]);
  // The URL says which department the page was opened from.
  const isOpd = useLocation().pathname.startsWith("/opd");
  const backLink = {
    to: getBoardUrl(visit?.type ?? (isOpd ? "outpatient" : "emergency")),
    label: t(
      (visit?.type ?? (isOpd ? "outpatient" : "emergency")) === "outpatient"
        ? "opd.title"
        : "emergency.title",
    ),
  };

  if (error) {
    return (
      <>
        <PageHeader title={t("triage.title")} backLink={backLink} />
        <Alert variant="error">{error}</Alert>
      </>
    );
  }
  if (!visit) return <LoadingState label={t("emergency.loading")} />;

  return (
    <>
      <title>{`${t("triage.title")} ${visit.visitNumber} | MediFlow`}</title>
      <PageHeader
        title={visit.acuity ? t("triage.retitle") : t("triage.title")}
        description={t("triage.description", {
          visitNumber: visit.visitNumber,
        })}
        backLink={backLink}
      />
      <div className="space-y-6">
        <PatientBanner
          patient={visit.patient}
          visitChips={
            <>
              <InfectionChip infectionRisk={visit.infectionRisk} />
              <PregnancyChip
                patient={visit.patient}
                pregnancy={visit.pregnancy}
              />
            </>
          }
        />
        {/* BR-REG-11: the nurse asks about allergies here, not reception. */}
        {isOpen(visit) && (visit.type === "outpatient") === isOpd && (
          <Card title={t("opd.allergy.title")}>
            <AllergyCheck
              // A new patient version (allergies recorded) starts the panel again.
              key={visit.patient.updatedAt}
              visitId={visit.id}
              patient={visit.patient}
              canRecord={can(
                visit.type === "outpatient" ? "opd.edit" : "emergency.edit",
              )}
              onRecorded={reload}
            />
          </Card>
        )}
        {/* Opened from the wrong department (e.g. transferred meanwhile). */}
        {(visit.type === "outpatient") !== isOpd ? (
          <Alert variant="info">{t("opd.triage.otherDepartment")}</Alert>
        ) : isOpen(visit) ? (
          // Keyed by version: after "Load the latest" the form starts again.
          <TriageForm key={visit.updatedAt} visit={visit} onReload={reload} />
        ) : (
          <Alert variant="info">{t("emergency.error.closed")}</Alert>
        )}
        <TriageHistory visit={visit} />
      </div>
    </>
  );
}

function TriageForm({
  visit,
  onReload,
}: {
  visit: VisitDetails;
  onReload: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { patient } = visit;
  const isChild =
    patient.dateOfBirth !== "" && getAge(patient.dateOfBirth) < ADULT_TEWS_AGE;
  const needsPregnancy = needsPregnancyStatus(patient);
  const [initial] = useState((): TriageFormValues => ({
    ...emptyTriageForm(
      visit.latestTriage?.chiefComplaint || visit.reasonForVisit,
      isChild ? "child" : "adult",
    ),
    // Re-triage: start from the answer already given at this visit.
    pregnancyStatus: visit.pregnancy?.status ?? "",
    pregnancyWeeks: visit.pregnancy?.weeks?.toString() ?? "",
  }));
  const [values, setValues] = useState<TriageFormValues>(initial);
  const [errors, setErrors] = useState<Partial<Record<TriageField, string>>>(
    {},
  );
  const [saveError, setSaveError] = useState("");
  const [hasConflict, setHasConflict] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const input = toTriageInput(values);
  const suggestion = suggestAcuity(input);
  const isIncomplete = suggestion.missingItems.length > 0;
  const isBelow =
    values.acuity !== "" &&
    acuityRank(values.acuity) > acuityRank(suggestion.suggestedAcuity);
  const hasChanges = JSON.stringify(values) !== JSON.stringify(initial);

  // Leave only once saved, so the unsaved-changes guard is already off.
  useEffect(() => {
    if (isSaved) {
      navigate(getBoardUrl(visit.type), {
        state: { triaged: visit.visitNumber },
      });
    }
  }, [isSaved, navigate, visit.type, visit.visitNumber]);

  function change(patch: Partial<TriageFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
  }

  function toggle<T extends string>(list: T[], item: T): T[] {
    return list.includes(item)
      ? list.filter((value) => value !== item)
      : [...list, item];
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const found: Partial<Record<TriageField, string>> = {};
    for (const issue of checkTriageInput(input, needsPregnancy)) {
      found[issue.field] ??= getTriageIssueText(issue, t);
    }
    setErrors(found);
    const firstField = Object.keys(found)[0];
    if (firstField) {
      document.getElementById(`triage-${firstField}`)?.focus();
      return;
    }

    setIsSaving(true);
    setSaveError("");
    setHasConflict(false);
    try {
      await visitsApi.recordTriage(visit.id, input, visit.updatedAt);
      setIsSaved(true);
    } catch (error) {
      setHasConflict(isConflictError(error));
      setSaveError(getErrorMessage(error));
      setIsSaving(false);
    }
  }

  /** A number field for one vital sign. */
  function vital(field: NumberVital) {
    return (
      <TextField
        id={`triage-${field}`}
        label={t(`triage.vital.${field}`)}
        hint={t(`triage.unit.${field}`)}
        type="text"
        inputMode="decimal"
        value={values[field]}
        onChange={(event) => change({ [field]: event.target.value })}
        error={errors[field]}
        autoComplete="off"
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <UnsavedChangesGuard hasChanges={hasChanges && !isSaved} />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title={t("triage.section.complaint")}>
            <div className="space-y-4">
              <TextField
                id="triage-chiefComplaint"
                label={t("triage.field.chiefComplaint")}
                isRequired
                maxLength={200}
                value={values.chiefComplaint}
                onChange={(event) =>
                  change({ chiefComplaint: event.target.value })
                }
                error={errors.chiefComplaint}
                autoComplete="off"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <RadioButtons
                  id="triage-ageGroup"
                  label={t("triage.field.ageGroup")}
                  hint={t("triage.field.ageGroupHint")}
                  options={[
                    { value: "adult", label: t("triage.ageGroup.adult") },
                    { value: "child", label: t("triage.ageGroup.child") },
                  ]}
                  value={values.ageGroup}
                  onChange={(ageGroup) => change({ ageGroup })}
                />
                <RadioButtons
                  id="triage-trauma"
                  label={t("triage.field.trauma")}
                  options={[
                    { value: "no", label: t("common.no") },
                    { value: "yes", label: t("common.yes") },
                  ]}
                  value={values.isTrauma}
                  onChange={(isTrauma) => change({ isTrauma })}
                />
              </div>
            </div>
          </Card>

          {needsPregnancy && (
            <Card>
              <PregnancyFields
                id="triage-pregnancy"
                status={values.pregnancyStatus}
                weeks={values.pregnancyWeeks}
                onChange={(patch) =>
                  change({
                    ...(patch.status !== undefined && {
                      pregnancyStatus: patch.status,
                    }),
                    ...(patch.weeks !== undefined && {
                      pregnancyWeeks: patch.weeks,
                    }),
                  })
                }
                hint={t("pregnancy.hint")}
                error={errors.pregnancy}
              />
            </Card>
          )}

          <Card
            title={t("triage.section.emergencySigns")}
            description={t("triage.section.emergencySignsHint")}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {EMERGENCY_SIGNS.map((sign) => (
                <Checkbox
                  key={sign}
                  id={`triage-sign-${sign}`}
                  label={t(`triage.sign.${sign}`)}
                  checked={values.emergencySigns.includes(sign)}
                  onChange={() =>
                    change({
                      emergencySigns: toggle(values.emergencySigns, sign),
                    })
                  }
                />
              ))}
            </div>
          </Card>

          <Card
            title={t("triage.section.veryUrgent")}
            description={t("triage.section.veryUrgentHint")}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {VERY_URGENT_SIGNS.map((sign) => (
                <Checkbox
                  key={sign}
                  id={`triage-urgent-${sign}`}
                  label={t(`triage.urgent.${sign}`)}
                  checked={values.veryUrgentSigns.includes(sign)}
                  onChange={() =>
                    change({
                      veryUrgentSigns: toggle(values.veryUrgentSigns, sign),
                    })
                  }
                />
              ))}
            </div>
          </Card>

          <Card
            title={t("triage.section.vitals")}
            description={t("triage.section.vitalsHint")}
          >
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {vital("systolic")}
                {vital("diastolic")}
                {vital("heartRate")}
                {vital("respiratoryRate")}
                {vital("temperature")}
                {vital("spo2")}
                {vital("glucose")}
                {vital("weight")}
              </div>
              <RadioButtons
                id="triage-avpu"
                label={t("triage.field.avpu")}
                options={AVPU_LEVELS.map((level) => ({
                  value: level,
                  label: t(`triage.avpu.${level}`),
                }))}
                value={values.avpu}
                onChange={(avpu) => change({ avpu })}
              />
              <RadioButtons
                id="triage-mobility"
                label={t("triage.field.mobility")}
                options={MOBILITY_LEVELS.map((level) => ({
                  value: level,
                  label: t(`triage.mobility.${level}`),
                }))}
                value={values.mobility}
                onChange={(mobility) => change({ mobility })}
              />
              <div className="max-w-48">{vital("painScore")}</div>
            </div>
          </Card>
        </div>

        {/* The decision: suggestion, then the nurse's choice. */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card title={t("triage.suggestion.title")}>
            <div className="space-y-3 text-sm">
              <p className="flex items-center justify-between gap-2">
                <span className="text-fg-muted">{t("triage.tews")}</span>
                <span className="font-semibold text-fg" data-tews>
                  {values.ageGroup === "child"
                    ? t("triage.tewsChild")
                    : suggestion.tews === null
                      ? t("triage.tewsIncomplete")
                      : suggestion.tews}
                </span>
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-fg-muted">
                  {t("triage.suggestion.suggested")}
                </span>
                <span data-suggested={suggestion.suggestedAcuity}>
                  <AcuityBadge acuity={suggestion.suggestedAcuity} />
                </span>
              </div>
              {suggestion.reasons.length > 0 && (
                <ul className="list-disc space-y-0.5 pl-5 text-xs text-fg-muted">
                  {[...new Set(suggestion.reasons)].map((reason) => (
                    <li key={reason}>{t(reason)}</li>
                  ))}
                </ul>
              )}
              {isIncomplete && (
                <p className="rounded-md bg-warning-soft px-3 py-2 text-xs text-warning">
                  {t("triage.suggestion.missing", {
                    items: suggestion.missingItems
                      .map((item) => t(`triage.item.${item}`))
                      .join(", "),
                  })}
                </p>
              )}
              <p className="text-xs text-fg-subtle">
                {t("triage.suggestion.disclaimer")}
              </p>
            </div>
          </Card>

          <Card title={t("triage.field.acuity")}>
            <div
              role="radiogroup"
              aria-label={t("triage.field.acuity")}
              id="triage-acuity"
              tabIndex={-1}
              className="space-y-2"
            >
              {ACUITIES.map((acuity) => (
                <AcuityChoice
                  key={acuity}
                  acuity={acuity}
                  isChecked={values.acuity === acuity}
                  isDisabled={
                    isIncomplete && (acuity === "green" || acuity === "yellow")
                  }
                  onChoose={() => change({ acuity })}
                />
              ))}
            </div>
            {errors.acuity && (
              <p className="mt-2 text-sm text-danger">{errors.acuity}</p>
            )}
            {isBelow && (
              <div className="mt-4">
                <TextArea
                  id="triage-overrideReason"
                  label={t("triage.field.overrideReason")}
                  hint={t("triage.field.overrideReasonHint")}
                  isRequired
                  rows={3}
                  value={values.overrideReason}
                  onChange={(event) =>
                    change({ overrideReason: event.target.value })
                  }
                  error={errors.overrideReason}
                />
              </div>
            )}
          </Card>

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
          <Button type="submit" fullWidth isLoading={isSaving}>
            {t("triage.submit")}
          </Button>
        </aside>
      </div>
    </form>
  );
}

/** One acuity to choose, with its colour, meaning and target time. */
function AcuityChoice({
  acuity,
  isChecked,
  isDisabled,
  onChoose,
}: {
  acuity: Acuity;
  isChecked: boolean;
  isDisabled: boolean;
  onChoose: () => void;
}) {
  const { t } = useTranslation();
  const minutes = ACUITY_TARGET_MINUTES[acuity];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isChecked}
      disabled={isDisabled}
      onClick={onChoose}
      data-acuity={acuity}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition",
        isChecked
          ? "border-primary ring-2 ring-primary"
          : "border-line hover:bg-muted",
        isDisabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
      )}
    >
      <span
        className={cn(
          "w-20 shrink-0 rounded-md px-2 py-1 text-center text-xs font-bold",
          ACUITY_COLOURS[acuity],
        )}
      >
        {t(`triage.acuity.${acuity}`)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-fg">
          {t(`triage.acuity.${acuity}Meaning`)}
        </span>
        <span className="block text-xs text-fg-muted">
          {minutes === 0
            ? t("triage.target.immediate")
            : t("triage.target.within", { minutes })}
        </span>
      </span>
      {isChecked && (
        <Check className="size-4 text-primary" aria-hidden="true" />
      )}
    </button>
  );
}

/** Earlier assessments of this visit, newest first (BR-TRI-01). */
function TriageHistory({ visit }: { visit: VisitDetails }) {
  const { t, language } = useTranslation();
  if (visit.triageHistory.length === 0) return null;
  return (
    <Card title={t("triage.history")} padded={false}>
      <ul className="divide-y divide-line">
        {visit.triageHistory.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm"
          >
            <AcuityBadge acuity={item.acuity} size="sm" />
            <span className="text-fg">{item.chiefComplaint}</span>
            <span className="text-fg-muted">
              {item.tews === null
                ? t("triage.tewsNone")
                : `${t("triage.tews")} ${item.tews}`}
            </span>
            {item.overrideReason && (
              <span className="text-warning">
                {t("triage.overridden", {
                  suggested: t(`triage.acuity.${item.suggestedAcuity}`),
                  reason: item.overrideReason,
                })}
              </span>
            )}
            <span className="ml-auto text-xs text-fg-muted">
              {formatDateTimeIn(item.recordedAt, language)} · {item.recordedBy}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
