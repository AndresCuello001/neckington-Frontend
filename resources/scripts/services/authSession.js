import { AUTH_SESSION_KEY } from "../config/authConfig.js";

export function saveSession(session) {
  window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function getAccessToken() {
  try {
    const session = JSON.parse(window.sessionStorage.getItem(AUTH_SESSION_KEY));

    if (
      session?.expiresAtUtc &&
      new Date(session.expiresAtUtc).getTime() <= Date.now()
    ) {
      clearSession();
      return null;
    }

    return session?.accessToken ?? null;
  } catch {
    return null;
  }
}

export function clearSession() {
  window.sessionStorage.removeItem(AUTH_SESSION_KEY);
}
