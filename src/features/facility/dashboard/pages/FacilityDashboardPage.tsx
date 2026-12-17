import { Sparkles } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { getFirstName, getGreeting } from "@/lib/format";

/** The home page for facility staff. For now a friendly note until their modules are built. */
export function FacilityDashboardPage() {
  const { user } = useAuth();

  return (
    <>
      <title>Dashboard | MediFlow</title>
      <PageHeader
        title={`${getGreeting()}, ${getFirstName(user?.fullName ?? "")}`}
        description={`Welcome to ${user?.facility?.name}.`}
      />
      <Card>
        <EmptyState
          icon={Sparkles}
          title="Your workspace is ready"
          description="Staff management, patient registration, pharmacy and more will appear in the menu as each module is added."
        />
      </Card>
    </>
  );
}
