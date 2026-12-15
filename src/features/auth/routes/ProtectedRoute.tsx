import { Navigate, Outlet, useLocation } from "react-router";
import { ROUTES } from "@/config/routes";
import { useAuth } from "../hooks/useAuth";
import type { UserRole } from "../types";

interface ProtectedRouteProps {
  /** Only these roles may open the pages inside. Leave out to allow every signed-in user. */
  allowedRoles?: UserRole[];
}

/**
 * Wraps pages that need a signed-in user.
 *  - Signed-out visitors go to the login page. We remember where they were
 *    going (`from`) so login can bring them back there afterwards.
 *  - Signed-in users without an allowed role go to the dashboard.
 */
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.dashboard} replace />;
  }

  return <Outlet />;
}
