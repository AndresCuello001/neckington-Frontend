import { getSession } from "./session.ts";

export class ApiError extends Error {
  details: unknown;
  status: number;
  constructor(
    message: string,
    { details = null, status = 0 }: { details?: unknown; status?: number } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.details = details;
    this.status = status;
  }
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text || null;
}

export async function request(
  url: string,
  options: RequestInit = {},
): Promise<unknown> {
  let response;

  try {
    const token = getSession()?.accessToken;
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    throw new ApiError(
      "No fue posible conectar con Neckington API. Confirma que el backend esté ejecutándose.",
      { details: error instanceof Error ? error.message : error },
    );
  }

  const body = await readResponseBody(response);

  if (!response.ok) {
    const errorBody =
      body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    const message = errorBody.message ?? errorBody.title;
    throw new ApiError(
      typeof message === "string"
        ? message
        : `La API respondió con el estado ${response.status}.`,
      {
        details: errorBody.details ?? body,
        status: response.status,
      },
    );
  }

  return body;
}
