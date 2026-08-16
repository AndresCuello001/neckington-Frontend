function fullName(contact) {
  return (
    [contact.firstName, contact.lastName].filter(Boolean).join(" ") ||
    "Contacto sin nombre"
  );
}

function normalizedSearchValue(contact) {
  return [
    contact.firstName,
    contact.lastName,
    contact.userEmail,
    contact.phoneNumber,
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase();
}

function createCell(text, className = "") {
  const cell = document.createElement("td");
  cell.className = className;
  cell.textContent = text || "—";
  return cell;
}

function createContactRow(contact) {
  const row = document.createElement("tr");
  row.append(
    createCell(fullName(contact), "contacts-directory__name"),
    createCell(contact.userEmail),
    createCell(contact.phoneNumber),
    createCell(contact.address),
  );
  return row;
}

function createMessage(message, type) {
  const messageElement = document.createElement("p");
  messageElement.className = `contacts-directory__message contacts-directory__message--${type}`;
  messageElement.textContent = message;
  return messageElement;
}

export function createContactsDirectory({
  container,
  countElement,
  statusElement,
}) {
  let contacts = [];
  let searchTerm = "";

  function updateCount(total = contacts.length) {
    countElement.textContent = `${total} ${total === 1 ? "contacto" : "contactos"}`;
  }

  function renderMessage(message, type) {
    container.replaceChildren(createMessage(message, type));
  }

  function render() {
    const filteredContacts = contacts.filter((contact) =>
      normalizedSearchValue(contact).includes(searchTerm),
    );

    updateCount(filteredContacts.length);

    if (filteredContacts.length === 0) {
      const message = searchTerm
        ? "No encontramos contactos con esa búsqueda."
        : "Todavía no hay contactos agendados.";
      renderMessage(message, "empty");
      return;
    }

    const tableWrapper = document.createElement("div");
    tableWrapper.className =
      "table-responsive contacts-directory__table-wrapper";

    const table = document.createElement("table");
    table.className = "table contacts-directory__table";
    table.innerHTML = `
      <thead>
        <tr>
          <th scope="col">Contacto</th>
          <th scope="col">Correo</th>
          <th scope="col">Teléfono</th>
          <th scope="col">Dirección</th>
        </tr>
      </thead>
    `;

    const tableBody = document.createElement("tbody");
    filteredContacts.forEach((contact) =>
      tableBody.append(createContactRow(contact)),
    );
    table.append(tableBody);
    tableWrapper.append(table);
    container.replaceChildren(tableWrapper);
  }

  return {
    render(initialContacts) {
      contacts = [...initialContacts];
      render();
    },
    setSearchTerm(value) {
      searchTerm = value.trim().toLocaleLowerCase();
      render();
    },
    showError(message) {
      updateCount(0);
      renderMessage(message, "error");
    },
    showLoading() {
      updateCount(0);
      renderMessage("Cargando todos los contactos…", "loading");
    },
  };
}
