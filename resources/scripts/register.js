import { register } from "./services/authApi.js";

const form = document.querySelector("#registerForm");
const displayNameInput = document.querySelector("#registerDisplayName");
const emailInput = document.querySelector("#registerEmail");
const passwordInput = document.querySelector("#registerPassword");
const passwordConfirmationInput = document.querySelector(
  "#registerPasswordConfirmation",
);
const submitButton = document.querySelector("#registerSubmit");
const errorElement = document.querySelector("#registerError");

function setSubmitting(isSubmitting) {
  submitButton.disabled = isSubmitting;
  submitButton
    .querySelector(".spinner-border")
    .classList.toggle("d-none", !isSubmitting);
  submitButton.querySelector(".register-submit__label").textContent =
    isSubmitting ? "Creando cuenta…" : "Crear cuenta";
}

function showError(message) {
  errorElement.textContent = message;
  errorElement.classList.remove("d-none");
}

function hideError() {
  errorElement.textContent = "";
  errorElement.classList.add("d-none");
}
 
function getErrorMessage(error) {
  const validationErrors = error?.details?.errors;

  if (validationErrors) {
    return Object.values(validationErrors).flat().join(" ");
  }

  return error.message || "No fue posible crear la cuenta.";
}

function passwordsMatch() {
  const matches = passwordInput.value === passwordConfirmationInput.value;
  passwordConfirmationInput.setCustomValidity(
    matches ? "" : "Las contraseñas deben coincidir.",
  );
  return matches;
}

passwordConfirmationInput.addEventListener("input", passwordsMatch);
passwordInput.addEventListener("input", () => {
  if (passwordConfirmationInput.value) {
    passwordsMatch();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();
  passwordsMatch();

  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    return;
  }

  setSubmitting(true);

  try {
    await register({
      displayName: displayNameInput.value.trim(),
      email: emailInput.value.trim(),
      password: passwordInput.value,
    });
    window.location.assign("./Login.html?registered=1");
  } catch (error) {
    showError(getErrorMessage(error));
  } finally {
    setSubmitting(false);
  }
});
