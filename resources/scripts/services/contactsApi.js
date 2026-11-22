import { CONTACT_ENDPOINTS } from "../config/apiConfig.js";
import { USE_MOCK_CONTACTS } from "../config/appConfig.js";
import { mockContacts } from "../data/mockContacts.js";
import { request } from "./httpClient.js";

let mockContactsStore = mockContacts.map((contact) => ({ ...contact }));

function clone(contact) {
  return { ...contact };
}

function nextMockId() {
  return Math.max(0, ...mockContactsStore.map((contact) => contact.id)) + 1;
}

export function getContacts() {
  if (USE_MOCK_CONTACTS) {
    return Promise.resolve(mockContactsStore.map(clone));
  }

  return request(CONTACT_ENDPOINTS.getAll);
}

export function getRecentContacts(limit = 5) {
  if (USE_MOCK_CONTACTS) {
    return Promise.resolve(
      [...mockContactsStore]
        .sort((first, second) => second.id - first.id)
        .slice(0, limit)
        .map(clone),
    );
  }

  return request(CONTACT_ENDPOINTS.recent(limit));
}

export function createContact(contact) {
  if (USE_MOCK_CONTACTS) {
    const createdContact = { id: nextMockId(), ...contact };
    mockContactsStore = [createdContact, ...mockContactsStore];
    return Promise.resolve(clone(createdContact));
  }

  return request(CONTACT_ENDPOINTS.create, {
    method: "POST",
    body: JSON.stringify(contact),
  });
}

export function updateContact(id, contact) {
  if (USE_MOCK_CONTACTS) {
    const index = mockContactsStore.findIndex((item) => item.id === id);

    if (index === -1) {
      return Promise.reject(new Error("No encontramos el contacto a editar."));
    }

    const updatedContact = { ...mockContactsStore[index], ...contact, id };
    mockContactsStore[index] = updatedContact;
    return Promise.resolve(clone(updatedContact));
  }

  return request(CONTACT_ENDPOINTS.byId(id), {
    method: "PATCH",
    body: JSON.stringify(contact),
  });
}

export function deleteContact(id) {
  if (USE_MOCK_CONTACTS) {
    mockContactsStore = mockContactsStore.filter(
      (contact) => contact.id !== id,
    );
    return Promise.resolve();
  }

  return request(CONTACT_ENDPOINTS.byId(id), { method: "DELETE" });
}
