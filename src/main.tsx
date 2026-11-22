import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "../resources/styles/style.css";
import "../resources/styles/landing.css";
import "../resources/styles/login.css";
import "./styles/react-contacts.css";
import App from "./App.tsx";

createRoot(document.querySelector("#root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
