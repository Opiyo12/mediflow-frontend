import { QRCodeSVG } from "qrcode.react";
import { FacilityLogo, useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { usePatientText } from "../hooks/usePatientText";
import type { Patient } from "../types";
import { getPatientScanLink } from "../utils/patientLinks";
import { getFormalName } from "../utils/patientName";

/**
 * The patient's ID card, the size of a bank card (85.6 × 54 mm).
 * The patient brings it on every visit. Its QR code holds only a link with the
 * patient NUMBER (no name, no medical details), so any phone, tablet or desk
 * scanner at the facility opens the right file, after signing in.
 * It always prints in light colours, even in dark mode ("print-area": see index.css).
 */
export function PatientCard({ patient }: { patient: Patient }) {
  const { t } = useTranslation();
  const { workspace } = useWorkspace();
  const { birthText } = usePatientText();
  const { facility } = workspace;

  return (
    <div className="print-area mx-auto w-full max-w-[340px]">
      <div
        data-patient-card={patient.mrn}
        className="flex aspect-[85.6/54] flex-col overflow-hidden rounded-xl bg-white text-slate-900 shadow-lg ring-1 ring-slate-200 print:shadow-none"
      >
        <div className="flex items-center gap-2.5 border-b-2 border-brand px-3.5 py-2">
          <FacilityLogo
            name={facility.name}
            logoUrl={facility.logoUrl}
            size="sm"
          />
          <p className="min-w-0 flex-1 text-xs leading-tight font-bold text-brand-deep">
            {facility.name}
          </p>
          <p className="text-[9px] font-semibold tracking-wider text-brand uppercase">
            {t("patients.card.title")}
          </p>
        </div>

        <div className="flex flex-1 items-center gap-3 px-3.5 py-2">
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="truncate text-sm font-bold">
              {getFormalName(patient)}
            </p>
            <div>
              <p className="text-[9px] text-slate-500">
                {t("patients.card.number")}
              </p>
              <p className="font-mono text-base leading-tight font-bold tracking-wide text-brand-deep">
                {patient.mrn}
              </p>
            </div>
            <dl className="flex gap-4 text-[10px] leading-tight">
              <div>
                <dt className="text-slate-500">{t("patients.card.born")}</dt>
                <dd className="font-medium">{birthText(patient)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t("patients.field.sex")}</dt>
                <dd className="font-medium">
                  {t(`patients.sex.${patient.sex}`)}
                </dd>
              </div>
            </dl>
          </div>
          <QRCodeSVG
            value={getPatientScanLink(patient.mrn)}
            size={84}
            level="M"
            marginSize={0}
            title={t("patients.card.qrLabel")}
            className="shrink-0"
          />
        </div>

        <p className="bg-slate-100 px-3.5 py-1 text-center text-[9px] text-slate-600">
          {t("patients.card.footer", { phone: facility.phone })}
        </p>
      </div>
    </div>
  );
}
