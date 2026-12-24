import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ScanLine } from "lucide-react";
import { ButtonLink, Card, EmptyState, LoadingState } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { patientsApi } from "../api/patientsApi";
import { getPatientRecordUrl } from "../utils/patientLinks";

/**
 * Opened by scanning the QR code on a patient card (/patients/mrn/RGH-00013).
 * Finds the patient at this facility, then goes straight to their file.
 * A card from another facility finds nothing here.
 */
export function OpenPatientByMrnPage() {
  const { mrn = "" } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    patientsApi
      .getPatientByMrn(mrn)
      .then((patient) => {
        // "replace": Back goes to where the scan started, not to this page.
        if (isCurrent)
          navigate(getPatientRecordUrl(patient.id), { replace: true });
      })
      .catch((findError) => {
        if (isCurrent) setError(getErrorMessage(findError));
      });
    return () => {
      isCurrent = false;
    };
  }, [mrn, navigate]);

  if (!error) {
    return <LoadingState label={t("patients.scan.finding")} />;
  }
  return (
    <Card className="mx-auto max-w-lg">
      <EmptyState
        icon={ScanLine}
        title={t("patients.scan.notFoundTitle")}
        description={error}
        action={
          <ButtonLink to={ROUTES.patients} variant="secondary">
            {t("patients.scan.search")}
          </ButtonLink>
        }
      />
    </Card>
  );
}
