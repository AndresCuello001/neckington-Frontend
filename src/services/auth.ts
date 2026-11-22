import { apiBaseUrl } from "./apiConfig.ts";
import { request } from "./httpClient.ts";
import { clearSession, getSession, saveSession } from "./session.ts";

export { getSession };
export async function login(credentials: { email: string; password: string }) {
  const response = await request(`${apiBaseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  const body =
    response && typeof response === "object"
      ? (response as Record<string, unknown>)
      : {};
  const accessToken =
    typeof response === "string"
      ? response
      : (body.accessToken ?? body.token ?? body.jwt);
  if (typeof accessToken !== "string" || !accessToken)
    throw new Error("La API no devolvió un token de acceso.");
  saveSession({
    accessToken,
    expiresAtUtc:
      typeof body.expiresAtUtc === "string" ? body.expiresAtUtc : null,
    user: body.user ?? body.userInfo ?? null,
  });
}
export function register(data: {
  displayName: string;
  email: string;
  password: string;
}) {
  return request(`${apiBaseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
export function logout() {
  clearSession();
}
