const ApiBaseUrl = 'https://localhost:'

export const ApiBaseURL = (globalThis.NECKINGTON_API_URL ?? ApiBaseUrl).replace(
  /\/$/,
  ''
)

export const CONTACT_ENDPOINTS = {
  getAll: `${ApiBaseURL}/api/Contacts/GetContacts`,
  recent(limit = 5) {
    return `${ApiBaseURL}/api/Contacts/recent?limit=${encodeURIComponent(limit)}`
  },
  create: `${ApiBaseURL}/api/Contacts/CreateContact`,
  byId(id) {
    return `${ApiBaseURL}/api/Contacts/${id}`
  },
}
