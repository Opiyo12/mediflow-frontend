import { useState } from "react";
import { useParams } from "react-router";
import { Ban, RotateCcw } from "lucide-react";
import {
  Alert,
  Avatar,
  Button,
  Card,
  DetailList,
  LoadingState,
  PageHeader,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useApiData } from "@/hooks/useApiData";
import { formatDate } from "@/lib/format";
import { facilitiesApi } from "../api/facilitiesApi";
import { ChangeStatusDialog } from "../components/ChangeStatusDialog";
import { FacilityStatusBadge } from "../components/FacilityStatusBadge";
import { FACILITY_TYPE_LABELS } from "../constants";

export function FacilityDetailsPage() {
  const { facilityId = "" } = useParams();
  const {
    data: facility,
    isLoading,
    error,
    reload,
  } = useApiData(() => facilitiesApi.getFacility(facilityId), [facilityId]);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

  const backLink = { to: ROUTES.facilities, label: "All facilities" };

  // Show the spinner only on the first load (after changes, keep showing the old data while it refreshes).
  if (isLoading && !facility) {
    return <LoadingState label="Loading facility…" />;
  }

  if (error || !facility) {
    return (
      <>
        <PageHeader title="Facility" backLink={backLink} />
        <Alert variant="error">
          {error || "This facility could not be found."}
        </Alert>
      </>
    );
  }

  const isActive = facility.status === "active";

  return (
    <>
      <title>{`${facility.name} | MediFlow`}</title>
      <PageHeader
        backLink={backLink}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {facility.name}
            <FacilityStatusBadge status={facility.status} />
          </span>
        }
        description={`${FACILITY_TYPE_LABELS[facility.type]} · ${facility.location}`}
        actions={
          <Button
            variant={isActive ? "secondary" : "primary"}
            onClick={() => setIsStatusDialogOpen(true)}
          >
            {isActive ? (
              <Ban className="size-4" aria-hidden="true" />
            ) : (
              <RotateCcw className="size-4" aria-hidden="true" />
            )}
            {isActive ? "Suspend facility" : "Reactivate facility"}
          </Button>
        }
      />

      {!isActive && (
        <div className="mb-6">
          <Alert variant="error">
            This facility is suspended. Its staff cannot sign in until it is
            reactivated.
          </Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Facility details" className="lg:col-span-2">
          <DetailList
            items={[
              { label: "Type", value: FACILITY_TYPE_LABELS[facility.type] },
              { label: "Location", value: facility.location },
              { label: "Phone", value: facility.phone },
              { label: "Email", value: facility.email },
              { label: "Staff accounts", value: facility.staffCount },
              { label: "Added on", value: formatDate(facility.createdAt) },
            ]}
          />
        </Card>

        <Card title="Administrator">
          <div className="flex items-center gap-3">
            <Avatar name={facility.adminName} />
            <div className="min-w-0">
              <p className="font-medium text-slate-900">{facility.adminName}</p>
              <p className="truncate text-sm text-slate-500">
                {facility.adminEmail}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Manages staff accounts and settings for this facility.
          </p>
        </Card>
      </div>

      <ChangeStatusDialog
        facility={facility}
        isOpen={isStatusDialogOpen}
        onClose={() => setIsStatusDialogOpen(false)}
        onChanged={reload}
      />
    </>
  );
}
