const defaultApiBaseUrl = "https://localhost:7062";

export const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL ?? defaultApiBaseUrl
).replace(/\/$/, "");

export const contactEndpoints = {
  all: `${apiBaseUrl}/api/Contacts/GetContacts`,
  create: `${apiBaseUrl}/api/Contacts/CreateContact`,
  byId(id: number) {
    return `${apiBaseUrl}/api/Contacts/${encodeURIComponent(id)}`;
  },
  recent(limit = 5) {
    return `${apiBaseUrl}/api/Contacts/recent?limit=${encodeURIComponent(limit)}`;
  },
};
