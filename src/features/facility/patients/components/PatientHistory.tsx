import { ArrowRight, History } from "lucide-react";
import { Alert, Card, EmptyState, LoadingState } from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import type { TranslationKey } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { patientsApi } from "../api/patientsApi";
import type { FieldChange, Patient } from "../types";

/** The label of each field that can appear in the history. */
const FIELD_LABELS: Record<string, TranslationKey> = {
  title: "patients.field.title",
  firstName: "patients.field.firstName",
  middleName: "patients.field.middleName",
  lastName: "patients.field.lastName",
  sex: "patients.field.sex",
  dateOfBirth: "patients.field.dateOfBirth",
  isDateOfBirthEstimated: "patients.field.estimatedAge",
  maritalStatus: "patients.field.maritalStatus",
  occupation: "patients.field.occupation",
  nationality: "patients.field.nationality",
  "identifier.type": "patients.field.idType",
  "identifier.number": "patients.field.idNumber",
  phone: "patients.field.phone",
  alternativePhone: "patients.field.alternativePhone",
  email: "patients.field.email",
  "address.village": "patients.field.village",
  "address.town": "patients.field.town",
  "address.district": "patients.field.district",
  "address.country": "patients.field.country",
  "nextOfKin.name": "patients.field.kinName",
  "nextOfKin.relationship": "patients.field.kinRelationship",
  "nextOfKin.phone": "patients.field.kinPhone",
  "payer.category": "patients.col.payer",
  "payer.name": "patients.correction.field.payerName",
  "payer.memberNumber": "patients.field.memberNumber",
  allergyStatus: "patients.field.allergyStatus",
  allergies: "patients.field.allergies",
  mergedFrom: "patients.correction.field.mergedFrom",
  mergedInto: "patients.correction.field.mergedInto",
};

/** Fields stored as a code, shown as words: the translation key's start. */
const CODED_FIELDS: Record<string, string> = {
  title: "patients.title",
  sex: "patients.sex",
  maritalStatus: "patients.marital",
  "identifier.type": "patients.idType",
  "nextOfKin.relationship": "patients.relationship",
  "payer.category": "patients.payer",
  allergyStatus: "patients.allergyStatus",
};

/**
 * The record's correction history (BR-REG-20): every change with the old
 * and new value, who made it and when, and the reason when one was needed.
 * The registration itself is the last entry.
 */
export function PatientHistory({ patient }: { patient: Patient }) {
  const { t, language } = useTranslation();
  const { data, error } = useApiData(
    () => patientsApi.listCorrections(patient.id),
    [patient.id, patient.updatedAt],
  );

  function valueText(change: FieldChange, value: string): string {
    if (value === "") return "—";
    if (change.field === "isDateOfBirthEstimated") {
      return value === "true" ? t("common.yes") : t("common.no");
    }
    const prefix = CODED_FIELDS[change.field];
    return prefix ? t(`${prefix}.${value}` as TranslationKey) : value;
  }

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!data) return <LoadingState label={t("patients.loadingOne")} />;

  return (
    <Card
      title={t("patients.tab.history")}
      description={data.length > 0 ? t("patients.correction.note") : undefined}
      padded={false}
    >
      {data.length === 0 && (
        <div className="p-5">
          <EmptyState
            icon={History}
            title={t("patients.correction.empty")}
            description={t("patients.correction.note")}
          />
        </div>
      )}
      <ol className="divide-y divide-line">
        {data.map((entry) => (
          <li key={entry.id} className="space-y-2 px-5 py-4" data-correction={entry.kind}>
            <p className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-medium text-fg">
                {t(`patients.correction.kind.${entry.kind}`)}
              </span>
              <span className="text-xs text-fg-muted">
                {formatDateTimeIn(entry.changedAt, language)} · {entry.changedBy}
              </span>
            </p>
            <ul className="space-y-1 text-sm">
              {entry.changes.map((change) => (
                <li
                  key={change.field}
                  className="flex flex-wrap items-center gap-x-2 gap-y-0.5"
                >
                  <span className="w-40 shrink-0 text-fg-muted">
                    {FIELD_LABELS[change.field]
                      ? t(FIELD_LABELS[change.field])
                      : change.field}
                  </span>
                  <span className="text-fg-subtle line-through">
                    {valueText(change, change.from)}
                  </span>
                  <ArrowRight
                    className="size-3.5 text-fg-subtle"
                    aria-label="→"
                  />
                  <span className="font-medium text-fg">
                    {valueText(change, change.to)}
                  </span>
                </li>
              ))}
            </ul>
            {entry.reason && (
              <p className="rounded-md bg-muted px-3 py-1.5 text-xs text-fg-muted">
                {t("patients.correction.reasonLabel", { reason: entry.reason })}
              </p>
            )}
          </li>
        ))}
        <li className="px-5 py-4 text-sm text-fg-muted">
          {t("patients.correction.registered", { name: patient.registeredBy })}{" "}
          · {formatDateTimeIn(patient.registeredAt, language)}
        </li>
      </ol>
    </Card>
  );
}
