import { PageHeader } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { getFirstName, getGreeting } from "@/lib/format";
import { FacilityWelcome } from "../components/FacilityWelcome";
import { PlatformOverview } from "../components/PlatformOverview";

/** The first page after signing in. What it shows depends on the user's role. */
export function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null; // ProtectedRoute already makes sure this never happens
  }

  const isSuperAdmin = user.role === "super_admin";

  return (
    <>
      <title>Dashboard | MediFlow</title>
      <PageHeader
        title={`${getGreeting()}, ${getFirstName(user.fullName)}`}
        description={
          isSuperAdmin
            ? "Here's how facilities on MediFlow are doing today."
            : `Welcome to ${user.facility?.name}.`
        }
      />

      {isSuperAdmin ? <PlatformOverview /> : <FacilityWelcome />}
    </>
  );
}
