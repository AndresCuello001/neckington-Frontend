import { actionCards } from "./data/actionCards.js";
import { createActionCard } from "./components/actionCard.js";
import { setupCreateContactForm } from "./components/createContactForm.js";
import { createContactsDirectory } from "./components/contactsDirectory.js";
import { createRecentContactsDashboard } from "./components/recentContactsDashboard.js";
import { APP_MODE } from "./config/appConfig.js";
import {
  mapApiContactToDashboard,
  mergeCreatedContact,
  newestContactsFirst,
} from "./mappers/contactMapper.js";
import {
  createContact,
  deleteContact,
  getContacts,
  getRecentContacts,
  updateContact,
} from "./services/contactsApi.js";
import { clearSession, getAccessToken } from "./services/authSession.js";

if (!getAccessToken() && APP_MODE !== "demo") {
  window.location.replace("./Login.html");
}

const actionCardsContainer = document.querySelector("#actionCards");
const recentContactsContainer = document.querySelector("#recentContacts");
const recentContactsCount = document.querySelector("#recentContactsCount");
const dashboardStatus = document.querySelector("#dashboardStatus");
const dashboardSection = document.querySelector("#dashboard");
const dashboardRefreshButton = document.querySelector("#refreshRecentContacts");
const dashboardViewAllButton = document.querySelector("#viewAllRecentContacts");
const contactForm = document.querySelector("#createContactForm");
const contactModal = document.querySelector("#createContactModal");
const contactModalTitle = document.querySelector("#createContactModalTitle");
const contactModalSubtitle = document.querySelector(
  ".contact-form-modal__subtitle",
);
const contactSubmit = document.querySelector("#createContactSubmit");
const contactError = document.querySelector("#createContactError");
const contactLoading = document.querySelector("#createContactLoading");
const contactsDirectoryModal = document.querySelector(
  "#contactsDirectoryModal",
);
const contactsDirectoryTitle = document.querySelector(
  "#contactsDirectoryTitle",
);
const contactsDirectoryList = document.querySelector("#contactsDirectoryList");
const contactsDirectoryCount = document.querySelector(
  "#contactsDirectoryCount",
);
const contactsDirectoryStatus = document.querySelector(
  "#contactsDirectoryStatus",
);
const contactsDirectorySearch = document.querySelector(
  "#contactsDirectorySearch",
);
const deleteContactModal = document.querySelector("#deleteContactModal");
const deleteContactName = document.querySelector("#deleteContactName");
const deleteContactConfirm = document.querySelector("#deleteContactConfirm");
const deleteContactError = document.querySelector("#deleteContactError");
const crmLayout = document.querySelector(".crm-layout");
const sidebarToggle = document.querySelector("#sidebarToggle");
const sidebarNavigation = document.querySelector("#sidebarNavigation");
const logoutLink = document.querySelector('a[href="#logout"]');
const mobileSidebarQuery = window.matchMedia("(max-width: 767px)");
let pendingDeletion = null;

function setSidebarCollapsed(isCollapsed) {
  crmLayout.classList.toggle("is-sidebar-collapsed", isCollapsed);
  sidebarToggle.setAttribute("aria-expanded", String(!isCollapsed));
  sidebarToggle.title = isCollapsed
    ? "Mostrar menú lateral"
    : "Ocultar menú lateral";
  sidebarToggle.querySelector(".sidebar-toggle__label").textContent =
    isCollapsed ? "Mostrar menú" : "Ocultar menú";

  try {
    window.localStorage.setItem(
      "neckington.sidebar.collapsed",
      String(isCollapsed),
    );
  } catch {
    // La preferencia es opcional si el navegador bloquea el almacenamiento local.
  }
}

function setMobileNavigation(isOpen) {
  crmLayout.classList.toggle("is-mobile-nav-open", isOpen);
  sidebarToggle.setAttribute("aria-expanded", String(isOpen));
  sidebarToggle.setAttribute(
    "aria-label",
    isOpen ? "Cerrar menú lateral" : "Abrir menú lateral",
  );
  sidebarToggle.title = isOpen ? "Cerrar menú lateral" : "Abrir menú lateral";
  sidebarToggle.querySelector(".sidebar-toggle__label").textContent = isOpen
    ? "Cerrar menú"
    : "Abrir menú";
}

function syncSidebarForViewport() {
  if (mobileSidebarQuery.matches) {
    setMobileNavigation(false);
    return;
  }

  crmLayout.classList.remove("is-mobile-nav-open");
  setSidebarCollapsed(crmLayout.classList.contains("is-sidebar-collapsed"));
}

function scrollToDashboard() {
  dashboardSection.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "start",
  });
}

function contactFullName(contact) {
  return (
    [contact.firstName, contact.lastName].filter(Boolean).join(" ") ||
    "este contacto"
  );
}

function configureContactForm(mode, contact = null) {
  const isEditing = mode === "edit";
  contactForm.dataset.mode = mode;
  contactForm.dataset.contactId = contact?.id ? String(contact.id) : "";
  contactModalTitle.textContent = isEditing
    ? "Editar contacto"
    : "Agregar contacto";
  contactModalSubtitle.textContent = isEditing
    ? "Actualiza los datos del contacto seleccionado."
    : "Completa los datos para registrar un nuevo contacto.";
  contactSubmit.dataset.idleLabel = isEditing
    ? "Guardar cambios"
    : "Guardar contacto";
  contactSubmit.dataset.submittingLabel = isEditing
    ? "Guardando cambios..."
    : "Guardando...";
  contactSubmit.querySelector(".create-contact-submit__label").textContent =
    contactSubmit.dataset.idleLabel;
  contactForm.reset();

  if (!contact) return;

  contactForm.elements.firstName.value = contact.firstName ?? "";
  contactForm.elements.lastName.value = contact.lastName ?? "";
  contactForm.elements.phone.value = contact.phoneNumber ?? "";
  contactForm.elements.userEmail.value = contact.userEmail ?? "";
  contactForm.elements.address.value = contact.address ?? "";
  contactForm.elements.workNumber.value = contact.workNumber ?? "";
  contactForm.elements.dateOfBirth.value = contact.dateOfBirth
    ? contact.dateOfBirth.slice(0, 10)
    : "";
}

function showModalAfterDirectoryCloses(modalElement) {
  contactsDirectoryModal.addEventListener(
    "hidden.bs.modal",
    () => window.bootstrap.Modal.getOrCreateInstance(modalElement).show(),
    { once: true },
  );
  window.bootstrap.Modal.getOrCreateInstance(contactsDirectoryModal).hide();
}

logoutLink?.addEventListener("click", (event) => {
  event.preventDefault();
  clearSession();
  window.location.assign("./Login.html");
});

try {
  setSidebarCollapsed(
    window.localStorage.getItem("neckington.sidebar.collapsed") === "true",
  );
} catch {
  setSidebarCollapsed(false);
}

sidebarToggle.addEventListener("click", () => {
  if (mobileSidebarQuery.matches) {
    setMobileNavigation(!crmLayout.classList.contains("is-mobile-nav-open"));
    return;
  }

  setSidebarCollapsed(!crmLayout.classList.contains("is-sidebar-collapsed"));
});

sidebarNavigation.addEventListener("click", () => {
  if (mobileSidebarQuery.matches) {
    setMobileNavigation(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    mobileSidebarQuery.matches &&
    crmLayout.classList.contains("is-mobile-nav-open")
  ) {
    setMobileNavigation(false);
    sidebarToggle.focus();
  }
});

mobileSidebarQuery.addEventListener("change", syncSidebarForViewport);
syncSidebarForViewport();

actionCardsContainer.innerHTML = actionCards.map(createActionCard).join("");

const recentContactsDashboard = createRecentContactsDashboard({
  container: recentContactsContainer,
  countElement: recentContactsCount,
  statusElement: dashboardStatus,
  refreshButton: dashboardRefreshButton,
});

const contactsDirectory = createContactsDirectory({
  container: contactsDirectoryList,
  countElement: contactsDirectoryCount,
  statusElement: contactsDirectoryStatus,
  onContactSelected(contact, mode) {
    if (mode === "edit-contact") {
      configureContactForm("edit", contact);
      showModalAfterDirectoryCloses(contactModal);
      return;
    }

    if (mode === "delete-contact") {
      pendingDeletion = contact;
      deleteContactName.textContent = contactFullName(contact);
      showModalAfterDirectoryCloses(deleteContactModal);
    }
  },
});

async function loadContactsDirectory() {
  contactsDirectory.showLoading();

  try {
    const contacts = await getContacts();
    contactsDirectory.render(newestContactsFirst(contacts));
  } catch (error) {
    contactsDirectory.showError(error.message);
  }
}

function openContactsDirectory(mode) {
  const isSearchMode = mode === "search";
  contactsDirectory.setSelectionMode(isSearchMode ? "view" : mode);
  contactsDirectory.setSearchTerm("");
  contactsDirectorySearch.value = "";
  contactsDirectoryTitle.textContent = isSearchMode
    ? "Buscar contacto"
    : mode === "edit-contact"
      ? "Selecciona un contacto para editar"
      : mode === "delete-contact"
        ? "Selecciona un contacto para eliminar"
        : "Todos los contactos";
  window.bootstrap.Modal.getOrCreateInstance(contactsDirectoryModal).show();
}

dashboardRefreshButton.addEventListener("click", loadRecentContacts);
dashboardViewAllButton.addEventListener("click", () => {
  openContactsDirectory("view");
});

contactsDirectorySearch.addEventListener("input", (event) => {
  contactsDirectory.setSearchTerm(event.target.value);
});

contactsDirectoryModal.addEventListener("show.bs.modal", loadContactsDirectory);
contactsDirectoryModal.addEventListener("shown.bs.modal", () => {
  contactsDirectorySearch.focus();
});

actionCardsContainer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  if (button.dataset.action === "create-contact") {
    configureContactForm("create");
  }

  if (button.dataset.action === "load-contacts") {
    event.preventDefault();
    openContactsDirectory("view");
  }

  if (button.dataset.action === "search-contacts") {
    event.preventDefault();
    openContactsDirectory("search");
  }

  if (button.dataset.action === "edit-contact") {
    event.preventDefault();
    openContactsDirectory("edit-contact");
  }

  if (button.dataset.action === "delete-contact") {
    event.preventDefault();
    openContactsDirectory("delete-contact");
  }

  if (button.dataset.action === "refresh-activity") {
    event.preventDefault();
    loadRecentContacts();
    scrollToDashboard();
  }
});

window.addEventListener("contact:created", (event) => {
  recentContactsDashboard.add(event.detail);
  scrollToDashboard();
});

setupCreateContactForm({
  form: contactForm,
  modalElement: contactModal,
  submitButton: contactSubmit,
  errorElement: contactError,
  loadingElement: contactLoading,
  async onSubmit(contactPayload, context) {
    if (context.mode === "edit") {
      await updateContact(context.id, contactPayload);
      await loadRecentContacts();
      return;
    }

    const apiContact = await createContact(contactPayload);
    const createdContact = mergeCreatedContact(apiContact, contactPayload);
    window.dispatchEvent(
      new CustomEvent("contact:created", {
        detail: mapApiContactToDashboard(createdContact, { isNew: true }),
      }),
    );
  },
});

deleteContactConfirm.addEventListener("click", async () => {
  if (!pendingDeletion) return;

  deleteContactError.classList.add("d-none");
  const originalLabel = deleteContactConfirm.textContent;
  deleteContactConfirm.disabled = true;
  deleteContactConfirm.textContent = "Eliminando...";

  try {
    await deleteContact(pendingDeletion.id);
    pendingDeletion = null;
    window.bootstrap.Modal.getOrCreateInstance(deleteContactModal).hide();
    await loadRecentContacts();
  } catch (error) {
    deleteContactError.textContent = error.message;
    deleteContactError.classList.remove("d-none");
  } finally {
    deleteContactConfirm.disabled = false;
    deleteContactConfirm.textContent = originalLabel;
  }
});

async function loadRecentContacts() {
  recentContactsDashboard.showLoading();
  recentContactsDashboard.setRefreshing(true);

  try {
    const contacts = await getRecentContacts(5);
    const recentContacts = Array.isArray(contacts)
      ? contacts.map((contact) => mapApiContactToDashboard(contact))
      : [];
    recentContactsDashboard.render(recentContacts);
  } catch (error) {
    recentContactsDashboard.showError(error.message);
  } finally {
    recentContactsDashboard.setRefreshing(false);
  }
}

configureContactForm("create");
loadRecentContacts();
