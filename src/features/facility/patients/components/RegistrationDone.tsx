import { CircleCheck, FolderOpen, UserPlus } from "lucide-react";
import { Button, ButtonLink, Card } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { Patient } from "../types";
import { getFormalName } from "../utils/patientName";
import { getPatientRecordUrl } from "../utils/patientLinks";
import { CheckInButton } from "./CheckInButton";
import { PatientCard } from "./PatientCard";
import { PatientCardActions } from "./PatientCardActions";

/**
 * Shown after registering, like the registration desk of a hospital system:
 * the new number, the patient card ready to print, and what to do next.
 */
export function RegistrationDone({
  patient,
  onRegisterAnother,
}: {
  patient: Patient;
  onRegisterAnother: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Card className="mx-auto max-w-3xl motion-safe:animate-scale-in">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
            <CircleCheck className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-semibold text-fg">
            {t("patients.done.title")}
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            {t("patients.done.description", { name: getFormalName(patient) })}
          </p>

          <div className="mt-5 rounded-xl border border-primary/30 bg-primary-soft px-5 py-3">
            <p className="text-xs font-medium tracking-wide text-fg-muted uppercase">
              {t("patients.field.mrn")}
            </p>
            <p className="mt-0.5 font-mono text-2xl font-semibold tracking-wider text-primary">
              {patient.mrn}
            </p>
          </div>

          <ol className="mt-5 list-decimal space-y-1 pl-5 text-sm text-fg-muted">
            <li>{t("patients.done.step1")}</li>
            <li>{t("patients.done.step2")}</li>
          </ol>
        </div>

        <div className="space-y-4">
          <PatientCard patient={patient} />
          <PatientCardActions patient={patient} />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-line pt-5">
        <Button variant="ghost" onClick={onRegisterAnother}>
          <UserPlus className="size-4" aria-hidden="true" />
          {t("patients.done.another")}
        </Button>
        <ButtonLink to={getPatientRecordUrl(patient.id)} variant="secondary">
          <FolderOpen className="size-4" aria-hidden="true" />
          {t("patients.done.open")}
        </ButtonLink>
        {/* The usual next step: today's visit (registration is once, check-in every visit). */}
        <CheckInButton patient={patient} />
      </div>
    </Card>
  );
}
