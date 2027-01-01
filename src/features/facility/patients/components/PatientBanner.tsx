import type { ReactNode } from "react";
import {
  CircleHelp,
  ShieldCheck,
  ShieldPlus,
  Siren,
  TriangleAlert,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Avatar } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { usePatientText } from "../hooks/usePatientText";
import type { Patient } from "../types";
import { getFormalName } from "../utils/patientName";

/**
 * The patient banner, at the top of every page about one patient.
 * Laid out like the NHS "patient banner" standard: the name (FAMILY, Given),
 * then what identifies the patient: MRN, date of birth and age, sex, ID.
 * The allergy status is always shown (BR-REG-11):
 *   red    = has allergies (listed),
 *   amber  = not recorded yet (must be asked; never read as "none"),
 *   green  = no known allergies (NKA), confirmed.
 * A temporary emergency record says so, with its alias (BR-EMG-02). Its payer
 * was never asked, so it is not shown.
 */
export function PatientBanner({
  patient,
  actions,
  visitChips,
}: {
  patient: Patient;
  /** Buttons on the right, e.g. "Patient card" and "Edit demographics". */
  actions?: ReactNode;
  /** Alerts that belong to the current visit, e.g. the pregnancy status (BR-PRG-05). */
  visitChips?: ReactNode;
}) {
  const { t } = useTranslation();
  const { ageText, birthText, payerText } = usePatientText();
  const name = getFormalName(patient);

  const details = [
    { label: t("patients.field.mrn"), value: patient.mrn, mono: true },
    {
      label: t("patients.banner.born"),
      value: `${birthText(patient)} (${ageText(patient)})`,
    },
    { label: t("patients.field.sex"), value: t(`patients.sex.${patient.sex}`) },
    patient.identifier.number && {
      label: t(`patients.idType.${patient.identifier.type || "other"}`),
      value: patient.identifier.number,
      mono: true,
    },
    patient.phone && { label: t("patients.field.phone"), value: patient.phone },
  ].filter(Boolean) as { label: string; value: string; mono?: boolean }[];

  return (
    <section
      aria-label={t("patients.banner.label")}
      className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm"
    >
      <div className="h-1 bg-linear-to-r from-brand-deep via-brand to-brand-bright" />
      <div className="flex flex-wrap items-start gap-4 p-5">
        <Avatar name={name} size="lg" />

        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold tracking-tight text-fg">
            {name}
            {patient.title && (
              <span className="ml-2 text-base font-normal text-fg-muted">
                ({t(`patients.title.${patient.title}`)})
              </span>
            )}
          </h1>

          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
            {details.map((item) => (
              <div key={item.label} className="flex items-baseline gap-1.5">
                <dt className="text-xs text-fg-subtle">{item.label}</dt>
                <dd
                  className={
                    item.mono
                      ? "font-mono font-medium text-fg"
                      : "font-medium text-fg"
                  }
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 flex flex-wrap gap-2">
            {patient.identityStatus === "temporary" && (
              <BannerChip tone="warning" icon={Siren}>
                {t("patients.temporary.chip", {
                  alias: patient.temporaryAlias,
                })}
              </BannerChip>
            )}
            <AllergyChip patient={patient} />
            {visitChips}
            {patient.identityStatus === "confirmed" && (
              <BannerChip
                tone={patient.payer.category === "cash" ? "neutral" : "info"}
                icon={ShieldPlus}
              >
                {payerText(patient)}
              </BannerChip>
            )}
          </div>
        </div>

        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </section>
  );
}

/** The allergy status, in one of three unmistakable colours. */
function AllergyChip({ patient }: { patient: Patient }) {
  const { t } = useTranslation();

  if (patient.allergyStatus === "known") {
    return (
      <BannerChip tone="danger" icon={TriangleAlert}>
        {t("patients.banner.allergies", { allergies: patient.allergies })}
      </BannerChip>
    );
  }
  if (patient.allergyStatus === "none") {
    return (
      <BannerChip tone="success" icon={ShieldCheck}>
        {t("patients.allergyStatus.none")}
      </BannerChip>
    );
  }
  return (
    <BannerChip tone="warning" icon={CircleHelp}>
      {t("patients.banner.allergiesUnknown")}
    </BannerChip>
  );
}

const CHIP_TONES = {
  danger: "border-danger/30 bg-danger-soft text-danger font-semibold",
  warning: "border-warning/30 bg-warning-soft text-warning font-medium",
  success: "border-success/25 bg-success-soft text-success",
  info: "border-info/20 bg-info-soft text-info",
  neutral: "border-line bg-muted text-fg-muted",
};

/** A small rounded label in the banner, e.g. "Allergies: Penicillin". */
export function BannerChip({
  tone,
  icon: Icon,
  children,
}: {
  tone: keyof typeof CHIP_TONES;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs ${CHIP_TONES[tone]}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {children}
    </span>
  );
}
