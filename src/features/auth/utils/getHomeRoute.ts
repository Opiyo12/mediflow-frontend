import { ROUTES } from "@/config/routes";
import type { UserRole } from "../types";

/** Where a user lands after signing in: the platform for super admins, their facility for everyone else. */
export function getHomeRoute(role: UserRole): string {
  return role === "super_admin"
    ? ROUTES.platformDashboard
    : ROUTES.facilityDashboard;
}
