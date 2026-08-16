import { AUTH_REDIRECT_URL } from "./config/authConfig.js";
import { login } from "./services/authApi.js";
import { saveSession } from "./services/authSession.js";

const form = document.querySelector("#loginForm");
const emailInput = document.querySelector("#loginEmail");
const passwordInput = document.querySelector("#loginPassword");
const submitButton = document.querySelector("#loginSubmit");
const errorElement = document.querySelector("#loginError");

if (new URLSearchParams(window.location.search).get("registered") === "1") {
  const successMessage = document.createElement("div");
  successMessage.className = "alert alert-success";
  successMessage.role = "status";
  successMessage.textContent = "Cuenta creada. Ahora inicia sesión.";
  form.prepend(successMessage);
}

function setSubmitting(isSubmitting) {
  submitButton.disabled = isSubmitting;
  submitButton
    .querySelector(".spinner-border")
    .classList.toggle("d-none", !isSubmitting);
  submitButton.querySelector(".login-submit__label").textContent = isSubmitting
    ? "Verificando…"
    : "Iniciar sesión";
}

function showError(message) {
  errorElement.textContent = message;
  errorElement.classList.remove("d-none");
}

function hideError() {
  errorElement.textContent = "";
  errorElement.classList.add("d-none");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    return;
  }

  setSubmitting(true);

  try {
    const session = await login({
      email: emailInput.value.trim(),
      password: passwordInput.value,
    });

    saveSession(session);
    window.location.assign(AUTH_REDIRECT_URL);
  } catch (error) {
    showError(error.message || "No fue posible iniciar sesión.");
    passwordInput.focus();
  } finally {
    setSubmitting(false);
  }
});
