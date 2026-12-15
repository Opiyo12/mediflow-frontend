import { createContext } from "react";
import type { LoginCredentials, User } from "../types";

/** Everything the rest of the app can know or do about the signed-in user. */
export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
