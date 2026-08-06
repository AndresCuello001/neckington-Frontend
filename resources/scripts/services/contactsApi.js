import { CONTACT_ENDPOINTS } from "../config/apiConfig.js";
import { request } from "./httpClient.js";

export function getContacts() {
  return request(CONTACT_ENDPOINTS.getAll);
}

export function createContact(contact) {
  return request(CONTACT_ENDPOINTS.create, {
    method: "POST",
    body: JSON.stringify(contact),
  });
}

export function deleteContact(id) {
  return request(CONTACT_ENDPOINTS.byId(id), { method: "DELETE" });
}
