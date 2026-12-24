import { Link } from "react-router";
import { Ban, ExternalLink, TriangleAlert } from "lucide-react";
import { Avatar, Badge, Button, Modal } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { usePatientText } from "../hooks/usePatientText";
import type { Patient, PotentialDuplicate } from "../types";
import { getPatientRecordUrl } from "../utils/patientLinks";
import { getFormalName } from "../utils/patientName";

/** What the server found before registering (see patientsApi.checkForExistingRecords). */
export interface ExistingRecords {
  sameIdRecord: Patient | null;
  potentialDuplicates: PotentialDuplicate[];
}

interface ExistingRecordsDialogProps {
  /** null = closed. */
  found: ExistingRecords | null;
  onClose: () => void;
  onRegisterAnyway: () => void;
  isSaving: boolean;
  /**
   * Completing a temporary emergency record (BR-EMG-11): if it is the same
   * person, the clerk merges the records instead of saving.
   */
  isCompleting?: boolean;
}

/**
 * Shown before saving a new patient, so one person never gets two records:
 *   - the same ID document is already on a record (BR-REG-07): registering is
 *     NOT possible; the clerk opens that record;
 *   - potential duplicates (BR-REG-12): each with the reason; the clerk opens
 *     the right record, or confirms it is a different person.
 */
export function ExistingRecordsDialog({
  found,
  onClose,
  onRegisterAnyway,
  isSaving,
  isCompleting = false,
}: ExistingRecordsDialogProps) {
  const { t } = useTranslation();
  const isBlocked = Boolean(found?.sameIdRecord);

  return (
    <Modal
      isOpen={found !== null}
      title={
        isBlocked
          ? t("patients.existing.idTitle")
          : t("patients.existing.duplicateTitle")
      }
      onClose={onClose}
      size="lg"
    >
      {isBlocked ? (
        <div className="flex items-start gap-3 rounded-lg bg-danger-soft p-3 text-sm text-fg">
          <Ban
            className="mt-0.5 size-4 shrink-0 text-danger"
            aria-hidden="true"
          />
          <p>{t("patients.existing.idDescription")}</p>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-lg bg-warning-soft p-3 text-sm text-fg">
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <p>{t("patients.existing.duplicateDescription")}</p>
        </div>
      )}

      {isCompleting && (
        <p className="mt-3 text-sm text-fg-muted">
          {t("patients.existing.mergeInstead")}
        </p>
      )}

      <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
        {found?.sameIdRecord ? (
          <RecordRow patient={found.sameIdRecord} reasons={["sameId"]} />
        ) : (
          found?.potentialDuplicates.map(({ patient, reasons }) => (
            <RecordRow key={patient.id} patient={patient} reasons={reasons} />
          ))
        )}
      </ul>

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          {t("patients.existing.back")}
        </Button>
        {!isBlocked && (
          <Button
            variant="secondary"
            onClick={onRegisterAnyway}
            isLoading={isSaving}
          >
            {isCompleting
              ? t("patients.existing.saveAnyway")
              : t("patients.existing.registerAnyway")}
          </Button>
        )}
      </div>
    </Modal>
  );
}

/** One existing record: who it is, and why it matched. */
function RecordRow({
  patient,
  reasons,
}: {
  patient: Patient;
  reasons: ("sameId" | PotentialDuplicate["reasons"][number])[];
}) {
  const { t } = useTranslation();
  const { ageAndSex, birthText } = usePatientText();

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Avatar name={getFormalName(patient)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-fg">
          {getFormalName(patient)}
        </p>
        <p className="text-xs text-fg-muted">
          <span className="font-mono">{patient.mrn}</span> ·{" "}
          {ageAndSex(patient)} · {birthText(patient)}
          {patient.phone && ` · ${patient.phone}`}
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          {reasons.map((reason) => (
            <Badge
              key={reason}
              tone={reason === "sameId" ? "danger" : "warning"}
            >
              {t(`patients.existing.reason.${reason}`)}
            </Badge>
          ))}
        </div>
      </div>
      <Link
        to={getPatientRecordUrl(patient.id)}
        className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        {t("patients.existing.open")}
        <ExternalLink className="size-3.5" aria-hidden="true" />
      </Link>
    </li>
  );
}
