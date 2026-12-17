/*
  The public "front door" of the auth module.
  Other parts of the app import from '@/features/auth' only, never from files
  deep inside this folder. That keeps each module's internals private.
*/
export { FACILITY_ROLES, ROLE_LABELS } from "./constants";
export { AuthProvider } from "./context/AuthProvider";
export { useAuth } from "./hooks/useAuth";
export { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
export { LoginPage } from "./pages/LoginPage";
export { GuestRoute } from "./routes/GuestRoute";
export { HomeRedirect } from "./routes/HomeRedirect";
export { ProtectedRoute } from "./routes/ProtectedRoute";
export { loadSession } from "./utils/sessionStorage";
export type { FacilityRole, User, UserFacility, UserRole } from "./types";
