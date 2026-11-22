import { createContactItem } from "./contactItem.js";

const INITIAL_ANIMATION_DELAY = 70;
const RECENT_CONTACT_LIMIT = 5;

function createDashboardMessage(message, type) {
  const element = document.createElement("div");
  element.className = `list-group-item contacts-list__message contacts-list__message--${type}`;
  element.textContent = message;
  return element;
}

export function createRecentContactsDashboard({
  container,
  countElement,
  statusElement,
  refreshButton,
}) {
  let contacts = [];

  function updateCount() {
    countElement.textContent = `${contacts.length} ${contacts.length === 1 ? "contacto" : "contactos"}`;
  }

  function showMessage(message, type) {
    contacts = [];
    container.replaceChildren(createDashboardMessage(message, type));
    updateCount();
    statusElement.textContent = message;
  }

  function render(initialContacts) {
    contacts = [...initialContacts].slice(0, RECENT_CONTACT_LIMIT);

    if (contacts.length === 0) {
      showMessage("Todavía no hay contactos registrados.", "empty");
      return;
    }

    const fragment = document.createDocumentFragment();

    contacts.forEach((contact, index) => {
      fragment.append(
        createContactItem(contact, {
          animate: true,
          animationDelay: index * INITIAL_ANIMATION_DELAY,
        }),
      );
    });

    container.replaceChildren(fragment);
    updateCount();
    statusElement.textContent = `${contacts.length} contactos recientes disponibles.`;
  }

  function add(contact) {
    const normalizedContact = {
      ...contact,
      date: contact.date ?? "Ahora",
      createdAt: contact.createdAt ?? new Date().toISOString(),
    };

    contacts.unshift(normalizedContact);
    contacts = contacts.slice(0, RECENT_CONTACT_LIMIT);

    if (container.querySelector(".contacts-list__message")) {
      container.replaceChildren();
    }

    container.prepend(createContactItem(normalizedContact, { animate: true }));

    while (container.children.length > RECENT_CONTACT_LIMIT) {
      container.lastElementChild.remove();
    }

    updateCount();
    statusElement.textContent = `${normalizedContact.name} fue agregado a contactos recientes.`;
  }

  return {
    add,
    render,
    showEmpty(message = "Aún no hay contactos recientes para mostrar.") {
      showMessage(message, "empty");
    },
    showError(message) {
      showMessage(message, "error");
    },
    showLoading() {
      showMessage("Cargando contactos...", "loading");
    },
    setRefreshing(isRefreshing) {
      refreshButton.disabled = isRefreshing;
      refreshButton.setAttribute("aria-busy", String(isRefreshing));
      refreshButton.querySelector("span").textContent = isRefreshing
        ? "Actualizando..."
        : "Actualizar";
    },
  };
}
