import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { getHomeRoute } from "../utils/getHomeRoute";

/** The "/" page: sends the signed-in user to their own home page. */
export function HomeRedirect() {
  const { user } = useAuth();

  if (!user) {
    return null; // ProtectedRoute already makes sure this never happens
  }
  return <Navigate to={getHomeRoute(user.role)} replace />;
}
