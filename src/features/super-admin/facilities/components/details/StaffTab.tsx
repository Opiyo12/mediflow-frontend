import { Users } from "lucide-react";
import {
  Alert,
  Avatar,
  Badge,
  Card,
  EmptyState,
  LoadingState,
} from "@/components/ui";
import { ROLE_LABELS } from "@/features/auth";
import { useApiData } from "@/hooks/useApiData";
import { formatDate, pluralize } from "@/lib/format";
import { facilitiesApi } from "../../api/facilitiesApi";
import type { Facility } from "../../types";

/** Everyone who works at the facility. The facility admin manages this list. */
export function StaffTab({ facility }: { facility: Facility }) {
  const {
    data: members,
    isLoading,
    error,
  } = useApiData(
    () => facilitiesApi.getFacilityMembers(facility.id),
    [facility],
  );

  if (isLoading && !members) return <LoadingState label="Loading staff…" />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!members) return null;

  return (
    <Card
      title="Staff"
      description={`${pluralize(members.length, "person", "people")} · managed by the facility administrator`}
      padded={false}
    >
      {members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No staff yet"
          description="The administrator adds staff after the facility is activated."
        />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Name
                </th>
                <th scope="col" className="px-5 py-3">
                  Role
                </th>
                <th scope="col" className="px-5 py-3">
                  Status
                </th>
                <th scope="col" className="px-5 py-3">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {members.map((member) => (
                <tr key={member.membershipId}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={member.fullName} />
                      <div className="min-w-0">
                        <p className="font-medium text-fg">{member.fullName}</p>
                        <p className="truncate text-xs text-fg-muted">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                    {ROLE_LABELS[member.role]}
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      tone={member.status === "active" ? "success" : "neutral"}
                    >
                      {member.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                    {formatDate(member.joinedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
