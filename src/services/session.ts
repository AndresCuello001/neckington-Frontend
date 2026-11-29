const key = "neckington.auth.session";

export type SessionUser = {
  id: string | null;
  displayName: string | null;
  email: string | null;
  role: "User" | "Supervisor" | "Admin";
};

export type Session = {
  accessToken: string;
  expiresAtUtc: string | null;
  user: SessionUser | null;
};

function readUser(value: unknown): SessionUser | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const displayName =
    typeof record.displayName === "string" && record.displayName.trim()
      ? record.displayName.trim()
      : null;
  const email =
    typeof record.email === "string" && record.email.trim()
      ? record.email.trim()
      : null;
  const id = typeof record.id === "string" ? record.id : null;
  const role =
    record.role === "Admin" || record.role === "Supervisor"
      ? record.role
      : "User";

  return displayName || email ? { id, displayName, email, role } : null;
}

function formatEmailName(email: string) {
  return email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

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
      user: "user" in stored ? readUser(stored.user) : null,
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

export function getSessionDisplayName(): string | null {
  const user = getSession()?.user;

  if (user?.displayName) return user.displayName;
  return user?.email ? formatEmailName(user.email) || user.email : null;
}

export function getSessionRole(): SessionUser["role"] {
  return getSession()?.user?.role ?? "User";
}
