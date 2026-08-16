import { actionCards } from "./data/actionCards.js";
import { createActionCard } from "./components/actionCard.js";
import { setupCreateContactForm } from "./components/createContactForm.js";
import { createContactsDirectory } from "./components/contactsDirectory.js";
import { createRecentContactsDashboard } from "./components/recentContactsDashboard.js";
import { USE_MOCK_CONTACTS } from "./config/appConfig.js";
import {
  mapApiContactToDashboard,
  mergeCreatedContact,
  newestContactsFirst,
} from "./mappers/contactMapper.js";
import { createContact, getContacts } from "./services/contactsApi.js";
import { clearSession, getAccessToken } from "./services/authSession.js";

if (!getAccessToken()) {
  window.location.replace("./Login.html");
}

const actionCardsContainer = document.querySelector("#actionCards");
const recentContactsContainer = document.querySelector("#recentContacts");
const recentContactsCount = document.querySelector("#recentContactsCount");
const dashboardStatus = document.querySelector("#dashboardStatus");
const dashboardSection = document.querySelector("#dashboard");
const createContactForm = document.querySelector("#createContactForm");
const createContactModal = document.querySelector("#createContactModal");
const createContactSubmit = document.querySelector("#createContactSubmit");
const createContactError = document.querySelector("#createContactError");
const createContactLoading = document.querySelector("#createContactLoading");
const contactsDirectoryModal = document.querySelector(
  "#contactsDirectoryModal",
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
const crmLayout = document.querySelector(".crm-layout");
const sidebarToggle = document.querySelector("#sidebarToggle");
const logoutLink = document.querySelector('a[href="#logout"]');

logoutLink?.addEventListener("click", (event) => {
  event.preventDefault();
  clearSession();
  window.location.assign("./Login.html");
});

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
  } catch {}
}

try {
  setSidebarCollapsed(
    window.localStorage.getItem("neckington.sidebar.collapsed") === "true",
  );
} catch {
  setSidebarCollapsed(false);
}

sidebarToggle.addEventListener("click", () => {
  setSidebarCollapsed(!crmLayout.classList.contains("is-sidebar-collapsed"));
});

actionCardsContainer.innerHTML = actionCards.map(createActionCard).join("");

const recentContactsDashboard = createRecentContactsDashboard({
  container: recentContactsContainer,
  countElement: recentContactsCount,
  statusElement: dashboardStatus,
});

const contactsDirectory = createContactsDirectory({
  container: contactsDirectoryList,
  countElement: contactsDirectoryCount,
  statusElement: contactsDirectoryStatus,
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

contactsDirectorySearch.addEventListener("input", (event) => {
  contactsDirectory.setSearchTerm(event.target.value);
});

contactsDirectoryModal.addEventListener("show.bs.modal", () => {
  contactsDirectorySearch.value = "";
  loadContactsDirectory();
});

contactsDirectoryModal.addEventListener("shown.bs.modal", () => {
  contactsDirectorySearch.focus();
});

actionCardsContainer.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="load-contacts"]');

  if (button) {
    window.bootstrap.Modal.getOrCreateInstance(contactsDirectoryModal).show();
  }
});

function scrollToDashboard() {
  dashboardSection.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "start",
  });
}

window.addEventListener("contact:created", (event) => {
  recentContactsDashboard.add(event.detail);
  scrollToDashboard();
});

setupCreateContactForm({
  form: createContactForm,
  modalElement: createContactModal,
  submitButton: createContactSubmit,
  errorElement: createContactError,
  loadingElement: createContactLoading,
  async onCreate(contactPayload) {
    const apiContact = await createContact(contactPayload);
    const createdContact = mergeCreatedContact(apiContact, contactPayload);

    window.dispatchEvent(
      new CustomEvent("contact:created", {
        detail: mapApiContactToDashboard(createdContact, { isNew: true }),
      }),
    );
  },
});

async function loadRecentContacts() {
  if (USE_MOCK_CONTACTS) {
    recentContactsDashboard.showEmpty();
    return;
  }

  recentContactsDashboard.showLoading();

  try {
    const contacts = await getContacts();
    const recentContacts = newestContactsFirst(contacts).map((contact) =>
      mapApiContactToDashboard(contact),
    );
    recentContactsDashboard.render(recentContacts);
  } catch (error) {
    recentContactsDashboard.showError(error.message);
  }
}

loadRecentContacts();
