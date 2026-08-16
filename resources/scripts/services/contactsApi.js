import { CONTACT_ENDPOINTS } from "../config/apiConfig.js";
import { USE_MOCK_CONTACTS } from "../config/appConfig.js";
import { mockContacts } from "../data/mockContacts.js";
import { request } from "./httpClient.js";

export function getContacts() {
  if (USE_MOCK_CONTACTS) {
    return Promise.resolve(mockContacts.map((contact) => ({ ...contact })));
  }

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
