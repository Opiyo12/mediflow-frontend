import { Link } from "react-router";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { formatDateIn } from "@/lib/format";
import { usePatientText } from "../hooks/usePatientText";
import type { Patient } from "../types";
import { getFormalName } from "../utils/patientName";
import { getPatientRecordUrl } from "../utils/patientLinks";

/** The patients list. Each row opens the patient's file. */
export function PatientsTable({ patients }: { patients: Patient[] }) {
  const { t, language } = useTranslation();
  const { ageText, birthText, payerText } = usePatientText();

  const headers = [
    t("patients.col.patient"),
    t("patients.field.mrn"),
    t("patients.field.sex"),
    t("patients.col.born"),
    t("patients.field.phone"),
    t("patients.col.payer"),
    t("patients.col.registered"),
  ];

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                scope="col"
                className="px-5 py-3 whitespace-nowrap"
              >
                {header}
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">{t("patients.existing.open")}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {patients.map((patient) => (
            <tr key={patient.id} className="group transition hover:bg-muted/50">
              <td className="min-w-64 px-5 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={getFormalName(patient)} />
                  <div className="min-w-0">
                    <Link
                      to={getPatientRecordUrl(patient.id)}
                      className="font-semibold text-fg hover:text-primary"
                    >
                      {getFormalName(patient)}
                    </Link>
                    {patient.identityStatus === "temporary" && (
                      <p className="text-xs font-medium text-warning">
                        {t("patients.temporary.chip", {
                          alias: patient.temporaryAlias,
                        })}
                      </p>
                    )}
                    {patient.allergyStatus === "known" && (
                      <p className="flex items-center gap-1 text-xs font-medium text-danger">
                        <TriangleAlert
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        {t("patients.hasAllergies")}
                      </p>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-5 py-3 font-mono text-xs whitespace-nowrap text-fg">
                {patient.mrn}
              </td>
              <td className="px-5 py-3 text-fg-muted">
                {t(`patients.sex.${patient.sex}`)}
              </td>
              <td className="px-5 py-3 whitespace-nowrap">
                <p className="text-fg">{birthText(patient)}</p>
                <p className="text-xs text-fg-muted">{ageText(patient)}</p>
              </td>
              <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                {patient.phone || "—"}
              </td>
              <td className="px-5 py-3">
                {/* A temporary record's payer was never asked. */}
                {patient.identityStatus === "temporary" ? (
                  <span className="text-fg-muted">—</span>
                ) : (
                  <Badge
                    tone={
                      patient.payer.category === "cash" ? "neutral" : "info"
                    }
                  >
                    {payerText(patient)}
                  </Badge>
                )}
              </td>
              <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                {formatDateIn(patient.registeredAt, language)}
              </td>
              <td className="pr-4">
                <Link
                  to={getPatientRecordUrl(patient.id)}
                  aria-label={t("common.open", {
                    name: getFormalName(patient),
                  })}
                  className="flex size-8 items-center justify-center rounded-lg text-fg-subtle transition group-hover:translate-x-0.5 group-hover:text-primary"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
