import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/**
 * Gives any component access to the signed-in user, login() and logout().
 *
 * Example:
 *   const { user, logout } = useAuth()
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth() must be used inside <AuthProvider>.");
  }
  return context;
}
