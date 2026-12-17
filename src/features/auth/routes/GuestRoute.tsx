import { Navigate, Outlet } from "react-router";
import { ROUTES } from "@/config/routes";
import { useAuth } from "../hooks/useAuth";

/**
 * Wraps pages meant only for signed-out visitors (login, forgot password).
 * A user who is already signed in goes straight to their home page.
 */
export function GuestRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return <Outlet />;
}
