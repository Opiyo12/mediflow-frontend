import { ArrowRight, CircleCheck, Plus } from "lucide-react";
import { Alert, Button, ButtonLink, Card, DetailList } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { RegistrationResult } from "../../types";
import { getFacilityUrl } from "../../utils/facilityLinks";
import { FacilityStatusBadge } from "../FacilityStatusBadge";

interface RegistrationCompleteProps {
  result: RegistrationResult;
  onRegisterAnother: () => void;
}

/** Step 6: the facility is saved. Tells the super admin what happens next. */
export function RegistrationComplete({
  result,
  onRegisterAnother,
}: RegistrationCompleteProps) {
  const { t } = useTranslation();
  const { facility, isNewAccount, temporaryPassword } = result;
  const isActive = facility.status === "active";

  return (
    <Card className="mx-auto max-w-2xl motion-safe:animate-scale-in">
      <div className="flex flex-col items-center py-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
          <CircleCheck className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-fg">
          {t("facilities.done.title", { name: facility.name })}
        </h2>
        <div className="mt-2">
          <FacilityStatusBadge status={facility.status} />
        </div>
        <p className="mt-3 max-w-md text-sm text-fg-muted">
          {isActive
            ? t("facilities.done.activeMessage", { admin: facility.adminName })
            : t("facilities.done.pendingMessage")}
        </p>
      </div>

      <div className="mt-6 rounded-xl bg-muted/60 p-5">
        <h3 className="mb-4 text-sm font-semibold text-fg">
          {t("facilities.done.signIn")}
        </h3>
        <DetailList
          items={[
            { label: t("facilities.field.name"), value: facility.adminName },
            { label: t("facilities.field.email"), value: facility.adminEmail },
            {
              label: t("facilities.field.password"),
              value: isNewAccount ? (
                <code className="rounded bg-surface px-1.5 py-0.5 font-mono">
                  {temporaryPassword ?? t("facilities.done.sentByEmail")}
                </code>
              ) : (
                t("facilities.done.existingPassword")
              ),
            },
          ]}
        />
      </div>

      {isNewAccount && temporaryPassword && (
        <div className="mt-4">
          <Alert variant="info">{t("facilities.done.shareNote")}</Alert>
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onRegisterAnother}>
          <Plus className="size-4" aria-hidden="true" />
          {t("facilities.done.registerAnother")}
        </Button>
        <ButtonLink to={getFacilityUrl(facility.id)}>
          {t("facilities.done.openFacility")}
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </Card>
  );
}
