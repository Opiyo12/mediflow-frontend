import { PageHeader } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { getFirstName, getGreeting } from "@/lib/format";
import { PlatformOverview } from "../components/PlatformOverview";
import { QuickActionsMenu } from "../components/QuickActionsMenu";

/** The super admin's home page: how every facility on MediFlow is doing. */
export function PlatformDashboardPage() {
  const { user } = useAuth();

  return (
    <>
      <title>Dashboard | MediFlow</title>
      <PageHeader
        title={`${getGreeting()}, ${getFirstName(user?.fullName ?? "")}`}
        description="Here's how facilities on MediFlow are doing today."
        actions={<QuickActionsMenu />}
      />
      <PlatformOverview />
    </>
  );
}
