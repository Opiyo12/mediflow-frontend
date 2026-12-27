import { QRCodeSVG } from "qrcode.react";
import { getFormalName, usePatientText } from "@/features/facility/patients";
import type { Patient } from "@/features/facility/patients";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { findLabTest } from "../labCatalog";
import { useLabText } from "../hooks/useLabText";
import type { Specimen } from "../types";

/**
 * The label stuck on the tube or pot, about 60 × 30 mm (BR-LAB-04).
 * Two identifiers, as laboratory practice requires: the patient's name and
 * MRN, plus the accession number. The QR code holds the accession number
 * only, never the name. It always prints in light colours ("print-area").
 */
export function SpecimenLabel({
  specimen,
  testCode,
  patient,
}: {
  specimen: Specimen;
  testCode: string;
  patient: Patient;
}) {
  const { language } = useTranslation();
  const { testName, specimenText } = useLabText();
  const { ageAndSex } = usePatientText();
  const test = findLabTest(testCode);

  return (
    <div className="print-area print-label mx-auto w-full max-w-[300px]">
      <div
        data-specimen-label={specimen.accessionNumber}
        className="flex items-center gap-3 rounded-md bg-white p-2.5 text-slate-900 ring-1 ring-slate-300"
      >
        <QRCodeSVG
          value={specimen.accessionNumber}
          size={64}
          level="M"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 text-[10px] leading-tight">
          <p className="font-mono text-sm font-bold tracking-wide">
            {specimen.accessionNumber}
          </p>
          <p className="truncate text-xs font-bold">{getFormalName(patient)}</p>
          <p>
            <span className="font-mono font-semibold">{patient.mrn}</span>
            {" · "}
            {ageAndSex(patient)}
          </p>
          <p className="truncate font-semibold">
            {testName(testCode)}
            {test && ` · ${specimenText(test.specimen)}`}
          </p>
          <p className="text-slate-600">
            {formatDateTimeIn(specimen.collectedAt, language)} ·{" "}
            {specimen.collectedBy}
          </p>
        </div>
      </div>
    </div>
  );
}
