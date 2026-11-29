import type {
  Contact,
  ContactPayload,
} from "../features/contacts/contactTypes.ts";
import { apiBaseUrl } from "./apiConfig.ts";
import { request } from "./httpClient.ts";

export type TeamUser = {
  id: string;
  displayName: string;
  email: string;
  isActive: boolean;
  role: "User" | "Supervisor" | "Admin";
  contactCount: number;
};

function isTeamUser(value: unknown): value is TeamUser {
  if (!value || typeof value !== "object") return false;
  const user = value as Record<string, unknown>;
  return (
    typeof user.id === "string" &&
    typeof user.displayName === "string" &&
    typeof user.email === "string" &&
    typeof user.isActive === "boolean" &&
    (user.role === "User" ||
      user.role === "Supervisor" ||
      user.role === "Admin") &&
    typeof user.contactCount === "number" &&
    user.contactCount >= 0
  );
}

export async function getTeamUsers(): Promise<TeamUser[]> {
  const result = await request(`${apiBaseUrl}/api/management/users`);
  if (!Array.isArray(result) || !result.every(isTeamUser))
    throw new Error("La API devolvió usuarios en un formato inesperado.");
  return result;
}

export async function getTeamContacts(userId: string): Promise<Contact[]> {
  const result = await request(
    `${apiBaseUrl}/api/management/users/${encodeURIComponent(userId)}/contacts`,
  );
  if (
    !Array.isArray(result) ||
    !result.every(
      (item) =>
        item &&
        typeof item.id === "number" &&
        typeof item.firstName === "string" &&
        typeof item.lastName === "string",
    )
  )
    throw new Error("La API devolvió contactos en un formato inesperado.");
  return result as Contact[];
}

export function updateTeamContact(
  userId: string,
  contactId: number,
  data: ContactPayload,
) {
  return request(
    `${apiBaseUrl}/api/management/users/${encodeURIComponent(userId)}/contacts/${encodeURIComponent(contactId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
}

export function changeTeamRole(userId: string, role: TeamUser["role"]) {
  return request(
    `${apiBaseUrl}/api/management/users/${encodeURIComponent(userId)}/role`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    },
  );
}
