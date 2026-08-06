export function mapContactFormToApi(formData) {
  const dateOfBirth = formData.get("dateOfBirth");

  return {
    firstName: formData.get("firstName").trim(),
    lastName: formData.get("lastName").trim(),
    dateOfBirth: dateOfBirth ? `${dateOfBirth}T00:00:00` : null,
    userEmail: formData.get("userEmail").trim(),
    phoneNumber: formData.get("phone").trim() || null,
    workNumber: formData.get("workNumber").trim() || null,
    address: formData.get("address").trim(),
  };
}

export function mapApiContactToDashboard(contact, options = {}) {
  return {
    id: contact.id,
    name:
      [contact.firstName, contact.lastName].filter(Boolean).join(" ") ||
      "Contacto sin nombre",
    phone: contact.phoneNumber,
    email: contact.userEmail,
    description: contact.address,
    date: options.isNew ? "Ahora" : "Reciente",
    createdAt: options.isNew ? new Date().toISOString() : null,
  };
}

export function mergeCreatedContact(apiContact, submittedContact) {
  return {
    ...submittedContact,
    ...apiContact,
    userEmail: apiContact.userEmail ?? submittedContact.userEmail,
  };
}

export function newestContactsFirst(contacts) {
  return [...contacts].sort((first, second) => second.id - first.id);
}
