import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { LoginCredentials, Session } from "../types";
import { authMock } from "./authMock";

/*
  All server calls for authentication.
  Each function either uses the fake data (authMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

async function login(credentials: LoginCredentials): Promise<Session> {
  if (USE_MOCK_API) {
    return authMock.login(credentials);
  }

  return apiRequest<Session>("/auth/login", {
    method: "POST",
    body: { email: credentials.email.trim(), password: credentials.password },
  });
}

async function requestPasswordReset(email: string): Promise<void> {
  if (USE_MOCK_API) {
    return authMock.requestPasswordReset(email);
  }

  await apiRequest("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });
}

export const authApi = {
  login,
  requestPasswordReset,
};
