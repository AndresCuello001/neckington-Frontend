const DEFAULT_API_BASE_URL = "https://localhost:7062";

export const API_BASE_URL = (
  globalThis.NECKINGTON_API_URL ?? DEFAULT_API_BASE_URL
).replace(/\/$/, "");

export const CONTACT_ENDPOINTS = {
  getAll: `${API_BASE_URL}/api/Contacts/GetContacts`,
  create: `${API_BASE_URL}/api/Contacts/CreateContact`,
  byId(id) {
    return `${API_BASE_URL}/api/Contacts/${id}`;
  },
};
