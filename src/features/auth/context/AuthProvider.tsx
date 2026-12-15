import { useState } from "react";
import type { ReactNode } from "react";
import { authApi } from "../api/authApi";
import type { LoginCredentials, User } from "../types";
import {
  clearSession,
  loadSession,
  saveSession,
} from "../utils/sessionStorage";
import { AuthContext } from "./AuthContext";

/**
 * Keeps track of who is signed in and shares it with the whole app.
 * Wrap the app in <AuthProvider> once, then call useAuth() anywhere.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  // On first load, restore the user from a previously saved session (if any).
  const [user, setUser] = useState<User | null>(
    () => loadSession()?.user ?? null,
  );

  async function login(credentials: LoginCredentials) {
    const session = await authApi.login(credentials); // throws if the login fails
    saveSession(session, credentials.rememberMe);
    setUser(session.user);
  }

  function logout() {
    clearSession();
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: user !== null,
    login,
    logout,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
