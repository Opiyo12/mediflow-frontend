import { API_URL } from "@/config/env";
import { ApiError } from "./errors";

/*
  The one place that talks to the real backend.
  Every module's api file uses `apiRequest()`, never `fetch()` directly.
*/

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: HttpMethod;
  /** Data to send. It is converted to JSON automatically. */
  body?: unknown;
}

/**
 * Sends a request to the backend and returns the JSON response.
 * Throws an Error with a readable message if anything goes wrong.
 *
 * Example:
 *   const session = await apiRequest<Session>("/auth/login", { method: "POST", body: { email, password } });
 */
export async function apiRequest<TResponse>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<TResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "include", // send the login cookie with every request
    });
  } catch {
    // fetch only throws when the server can't be reached at all.
    throw new Error(
      "Cannot reach the server. Check your connection and try again.",
    );
  }

  // Some responses have no body, so don't fail if there is no JSON.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Use the server's message if it sent one, e.g. { "message": "Incorrect email or password." }
    throw new ApiError(
      data?.message ?? `Request failed (error ${response.status}).`,
      response.status,
    );
  }

  return data as TResponse;
}
