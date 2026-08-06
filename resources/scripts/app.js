import { actionCards } from "./data/actionCards.js";
import { createActionCard } from "./components/actionCard.js";
import { setupCreateContactForm } from "./components/createContactForm.js";
import { createRecentContactsDashboard } from "./components/recentContactsDashboard.js";
import {
  mapApiContactToDashboard,
  mergeCreatedContact,
  newestContactsFirst,
} from "./mappers/contactMapper.js";
import { createContact, getContacts } from "./services/contactsApi.js";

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

actionCardsContainer.innerHTML = actionCards.map(createActionCard).join("");

const recentContactsDashboard = createRecentContactsDashboard({
  container: recentContactsContainer,
  countElement: recentContactsCount,
  statusElement: dashboardStatus,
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
