const key = "neckington.auth.session";

export type Session = {
  accessToken: string;
  expiresAtUtc: string | null;
  user: unknown;
};

export function getSession(): Session | null {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (
      !stored ||
      typeof stored !== "object" ||
      !("accessToken" in stored) ||
      typeof stored.accessToken !== "string" ||
      !stored.accessToken
    )
      return null;
    const expiry =
      "expiresAtUtc" in stored && typeof stored.expiresAtUtc === "string"
        ? stored.expiresAtUtc
        : null;
    if (expiry && new Date(expiry).getTime() <= Date.now()) {
      clearSession();
      return null;
    }
    return {
      accessToken: stored.accessToken,
      expiresAtUtc: expiry,
      user: "user" in stored ? stored.user : null,
    };
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  sessionStorage.setItem(key, JSON.stringify(session));
}
export function clearSession(): void {
  sessionStorage.removeItem(key);
}
