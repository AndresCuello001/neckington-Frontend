import { contactEndpoints } from "./apiConfig.ts";
import { request } from "./httpClient.ts";
import type {
  Contact,
  ContactPayload,
} from "../features/contacts/contactTypes.ts";

function validateContacts(value: unknown): Contact[] {
  if (
    !Array.isArray(value) ||
    !value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.id === "number" &&
        typeof item.firstName === "string" &&
        typeof item.lastName === "string",
    )
  ) {
    throw new Error("La API devolvió una lista de contactos inválida.");
  }
  return value as Contact[];
}

export async function getContacts(): Promise<Contact[]> {
  return validateContacts(await request(contactEndpoints.all));
}

export async function getRecentContacts(limit = 5): Promise<Contact[]> {
  return validateContacts(await request(contactEndpoints.recent(limit)));
}

export function createContact(contact: ContactPayload) {
  return request(contactEndpoints.create, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(contact),
  });
}

export function updateContact(id: number, contact: ContactPayload) {
  return request(contactEndpoints.byId(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(contact),
  });
}

export function deleteContact(id: number) {
  return request(contactEndpoints.byId(id), { method: "DELETE" });
}
