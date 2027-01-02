import { ClipboardList } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import type { Patient } from "../types";

/**
 * "Check in to OPD" for one patient: opens the OPD check-in with the
 * patient already chosen (BR-OPD-01 to 04). Only for confirmed records,
 * when OPD is on and the role can check patients in. A patient who already
 * has an open visit is refused by the server (BR-VIS-01).
 */
export function CheckInButton({
  patient,
  variant = "primary",
}: {
  patient: Patient;
  variant?: "primary" | "secondary";
}) {
  const { t } = useTranslation();
  const { can, hasModule } = useWorkspace();
  if (
    patient.identityStatus !== "confirmed" ||
    !hasModule("opd") ||
    !can("opd.create")
  ) {
    return null;
  }
  return (
    <ButtonLink
      to={ROUTES.opd}
      state={{ openCheckIn: true, checkInPatient: patient }}
      variant={variant}
    >
      <ClipboardList className="size-4" aria-hidden="true" />
      {t("patients.checkIn")}
    </ButtonLink>
  );
}
