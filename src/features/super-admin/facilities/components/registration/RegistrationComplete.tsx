import { ArrowRight, CircleCheck, Plus } from "lucide-react";
import { Alert, Button, ButtonLink, Card, DetailList } from "@/components/ui";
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
  const { facility, isNewAccount, temporaryPassword } = result;
  const isActive = facility.status === "active";

  return (
    <Card className="mx-auto max-w-2xl motion-safe:animate-scale-in">
      <div className="flex flex-col items-center py-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
          <CircleCheck className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-fg">
          {facility.name} is registered
        </h2>
        <div className="mt-2">
          <FacilityStatusBadge status={facility.status} />
        </div>
        <p className="mt-3 max-w-md text-sm text-fg-muted">
          {isActive
            ? `${facility.adminName} can now sign in and take over: adding staff and setting up the facility.`
            : "Saved as pending. Activate it from the facility page when it's ready to go live."}
        </p>
      </div>

      <div className="mt-6 rounded-xl bg-muted/60 p-5">
        <h3 className="mb-4 text-sm font-semibold text-fg">
          Administrator sign-in
        </h3>
        <DetailList
          items={[
            { label: "Name", value: facility.adminName },
            { label: "Email", value: facility.adminEmail },
            {
              label: "Password",
              value: isNewAccount ? (
                <code className="rounded bg-surface px-1.5 py-0.5 font-mono">
                  {temporaryPassword ?? "Sent by email"}
                </code>
              ) : (
                "Their existing password"
              ),
            },
          ]}
        />
      </div>

      {isNewAccount && temporaryPassword && (
        <div className="mt-4">
          <Alert variant="info">
            Share this first password with the administrator securely. In the
            live system they receive an email invitation instead.
          </Alert>
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onRegisterAnother}>
          <Plus className="size-4" aria-hidden="true" />
          Register another
        </Button>
        <ButtonLink to={getFacilityUrl(facility.id)}>
          Open facility
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </Card>
  );
}
