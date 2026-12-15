import { generatePath } from "react-router";
import { CircleCheck } from "lucide-react";
import { Button, ButtonLink, Card } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import type { CreatedFacility } from "../types";

interface FacilityCreatedNoticeProps {
  result: CreatedFacility;
  onAddAnother: () => void;
}

/** Shown after a facility is created: what happens next, and the admin's sign-in details. */
export function FacilityCreatedNotice({
  result,
  onAddAnother,
}: FacilityCreatedNoticeProps) {
  const { facility, temporaryPassword } = result;

  return (
    <Card>
      <div className="flex flex-col items-center px-4 py-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-green-50 text-success">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          {facility.name} is ready
        </h2>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          The facility and its administrator account have been created.{" "}
          {facility.adminName} can now sign in and add their staff.
        </p>

        <dl className="mt-6 w-full max-w-sm space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-left text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Sign-in email</dt>
            <dd className="font-medium text-slate-900">
              {facility.adminEmail}
            </dd>
          </div>
          {temporaryPassword && (
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Temporary password</dt>
              <dd className="font-mono font-medium text-slate-900">
                {temporaryPassword}
              </dd>
            </div>
          )}
        </dl>
        <p className="mt-3 max-w-sm text-xs text-slate-500">
          {temporaryPassword
            ? "Share these details privately with the administrator."
            : "We've emailed sign-in instructions to the administrator."}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onClick={onAddAnother}>
            Add another facility
          </Button>
          <ButtonLink
            to={generatePath(ROUTES.facilityDetails, {
              facilityId: facility.id,
            })}
          >
            View facility
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}
