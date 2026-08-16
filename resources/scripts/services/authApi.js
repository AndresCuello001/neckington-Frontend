import { AUTH_ENDPOINTS } from "../config/authConfig.js";
import { request } from "./httpClient.js";

function getAccessToken(response) {
  if (typeof response === "string") {
    return response;
  }

  return response?.accessToken ?? response?.token ?? response?.jwt ?? null;
}

export async function login({ email, password }) {
  const response = await request(AUTH_ENDPOINTS.login, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const accessToken = getAccessToken(response);

  if (!accessToken) {
    throw new Error(
      "La API no devolvió un token. Revisa el formato de respuesta de AuthController.",
    );
  }

  return {
    accessToken,
    expiresAtUtc: response?.expiresAtUtc ?? null,
    user: response?.user ?? response?.userInfo ?? null,
  };
}

export function register({ displayName, email, password }) {
  return request(AUTH_ENDPOINTS.register, {
    method: "POST",
    body: JSON.stringify({ displayName, email, password }),
  });
}
