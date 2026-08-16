import { getAccessToken } from "./authSession.js";

export class ApiError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function readResponseBody(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text || null;
}

export async function request(url, options = {}) {
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(getAccessToken()
          ? { Authorization: `Bearer ${getAccessToken()}` }
          : {}),
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    throw new ApiError(
      "No fue posible conectar con Neckington API. Confirma que el backend esté ejecutándose.",
      { details: error.message },
    );
  }

  const body = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiError(
      body?.message ??
        body?.title ??
        `La API respondió con el estado ${response.status}.`,
      {
        status: response.status,
        details: body?.details ?? body,
      },
    );
  }

  return body;
}
