import type { Session } from "../types";

/*
  Saves the signed-in session in the browser.

  - "Remember me" ticked     -> localStorage   (survives closing the browser)
  - "Remember me" not ticked -> sessionStorage (cleared when the browser closes)

  Note: when a real backend exists, the token should be stored in a secure
  httpOnly cookie set by the server instead. That is safer than browser storage.
*/

const SESSION_KEY = "mediflow.session";

export function saveSession(session: Session, rememberMe: boolean): void {
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadSession(): Session | null {
  const savedSession =
    localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
  if (!savedSession) {
    return null;
  }

  try {
    return JSON.parse(savedSession) as Session;
  } catch {
    // The saved data is broken: throw it away and start signed out.
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
