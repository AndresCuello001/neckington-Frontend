import { mapContactFormToApi } from "../mappers/contactMapper.js";

function setSubmitting(submitButton, isSubmitting) {
  submitButton.disabled = isSubmitting;
  submitButton
    .querySelector(".spinner-border")
    .classList.toggle("d-none", !isSubmitting);
  submitButton.querySelector(".create-contact-submit__label").textContent =
    isSubmitting
      ? (submitButton.dataset.submittingLabel ?? "Guardando...")
      : (submitButton.dataset.idleLabel ?? "Guardar contacto");
}

function showError(errorElement, message) {
  errorElement.textContent = message;
  errorElement.classList.remove("d-none");
}

function clearError(errorElement) {
  errorElement.textContent = "";
  errorElement.classList.add("d-none");
}

function setFormLoading({ form, loadingElement }, isLoading) {
  form.hidden = isLoading;
  loadingElement.hidden = !isLoading;
}

export function setupCreateContactForm({
  form,
  modalElement,
  submitButton,
  errorElement,
  loadingElement,
  onSubmit,
}) {
  const modal = window.bootstrap.Modal.getOrCreateInstance(modalElement);
  let loadingTimerId;

  function clearLoadingTimer() {
    window.clearTimeout(loadingTimerId);
    loadingTimerId = undefined;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    clearError(errorElement);

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    setSubmitting(submitButton, true);

    try {
      const contact = mapContactFormToApi(new FormData(form));
      await onSubmit(contact, {
        id: Number(form.dataset.contactId) || null,
        mode: form.dataset.mode ?? "create",
      });
      modal.hide();
    } catch (error) {
      showError(errorElement, error.message);
    } finally {
      setSubmitting(submitButton, false);
    }
  });

  modalElement.addEventListener("show.bs.modal", () => {
    setFormLoading({ form, loadingElement }, true);
    clearLoadingTimer();
  });

  modalElement.addEventListener("shown.bs.modal", () => {
    // Este tiempo mínimo evita un parpadeo y permite percibir la transición.
    loadingTimerId = window.setTimeout(() => {
      setFormLoading({ form, loadingElement }, false);
      form.elements.firstName.focus();
    }, 450);
  });

  modalElement.addEventListener("hidden.bs.modal", () => {
    clearLoadingTimer();
    setFormLoading({ form, loadingElement }, true);
    form.reset();
    form.classList.remove("was-validated");
    clearError(errorElement);
  });
}
