import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/auth.ts";
import ContactsDirectory from "../features/contacts/components/ContactsDirectory.tsx";
import RecentContactsDashboard from "../features/contacts/components/RecentContactsDashboard.tsx";
import useContacts from "../features/contacts/hooks/useContacts.ts";
import type {
  Contact,
  ContactPayload,
} from "../features/contacts/contactTypes.ts";
import ContactFormModal from "../features/contacts/components/ContactFormModal.tsx";
import DeleteContactDialog from "../features/contacts/components/DeleteContactDialog.tsx";
import {
  createContact,
  updateContact,
  deleteContact,
} from "../services/contactsApi.ts";

type DialogState =
  | { mode: "create"; contact: null }
  | { mode: "edit" | "delete"; contact: Contact };

export default function ContactsPage({
  preview = false,
}: {
  preview?: boolean;
}) {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => window.matchMedia("(max-width: 767px)").matches,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [busy, setBusy] = useState(false);
  const [mutationError, setMutationError] = useState("");
  const { directory, loadDirectory, loadRecent, recent } = useContacts(preview);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  function openCreate() {
    setStatus("");
    setMutationError("");
    setDialog({ mode: "create", contact: null });
  }

  async function saveContact(payload: ContactPayload) {
    if (busy || !dialog || dialog.mode === "delete") return;
    if (preview) {
      setMutationError(
        "Vista previa: los cambios no se guardan. Inicia sesión para usar la API.",
      );
      return;
    }
    setBusy(true);
    setMutationError("");
    try {
      if (dialog.mode === "edit")
        await updateContact(dialog.contact.id, payload);
      else await createContact(payload);
      setDialog(null);
      setStatus(
        dialog.mode === "edit"
          ? "Contacto actualizado correctamente."
          : "Contacto creado correctamente.",
      );
      await Promise.all([loadDirectory(), loadRecent()]);
    } catch (error) {
      setMutationError(
        error instanceof Error
          ? error.message
          : "No fue posible guardar el contacto.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeContact() {
    if (busy || !dialog || dialog.mode !== "delete") return;
    if (preview) {
      setMutationError("Vista previa: no se eliminan contactos reales.");
      return;
    }
    setBusy(true);
    setMutationError("");
    try {
      await deleteContact(dialog.contact.id);
      setDialog(null);
      setStatus("Contacto eliminado correctamente.");
      await Promise.all([loadDirectory(), loadRecent()]);
    } catch (error) {
      setMutationError(
        error instanceof Error
          ? error.message
          : "No fue posible eliminar el contacto.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`crm-layout${isSidebarCollapsed ? " is-sidebar-collapsed" : " is-mobile-nav-open"}`}
    >
      <aside
        id="crm-sidebar"
        className="crm-sidebar"
        aria-label="Navegación principal"
        hidden={isSidebarCollapsed}
      >
        <div className="crm-sidebar__top">
          <Link className="crm-brand" to="/contacts">
            <span className="crm-brand__label">Neckington</span>
          </Link>
          <button
            className="crm-sidebar__close"
            type="button"
            aria-label="Cerrar menú lateral"
            onClick={() => setIsSidebarCollapsed(true)}
          >
            ×
          </button>
        </div>
        <nav className="crm-sidebar__navigation" aria-label="Secciones del CRM">
          <a
            aria-current="page"
            className="crm-sidebar__link crm-sidebar__link--active"
            href="#contacts"
          >
            <span className="crm-sidebar__link-label">Contactos</span>
          </a>
          <a className="crm-sidebar__link" href="#dashboard">
            <span className="crm-sidebar__link-label">Actividad</span>
          </a>
        </nav>
      </aside>

      <div className="crm-workspace">
        <header className="crm-header">
          <div className="crm-header__content">
            <div className="crm-header__title-group">
              <button
                aria-expanded={!isSidebarCollapsed}
                aria-controls="crm-sidebar"
                aria-label={
                  isSidebarCollapsed
                    ? "Mostrar menú lateral"
                    : "Ocultar menú lateral"
                }
                className="sidebar-toggle"
                onClick={() => setIsSidebarCollapsed((current) => !current)}
                title={
                  isSidebarCollapsed
                    ? "Mostrar menú lateral"
                    : "Ocultar menú lateral"
                }
                type="button"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="crm-header__context">
                <span className="crm-header__eyebrow">¡Buen día, usuario!</span>
                <h1 className="crm-page-title">Directorio de contactos</h1>
              </div>
            </div>
            <details
              className="crm-account"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget))
                  event.currentTarget.open = false;
              }}
            >
              <summary
                className="crm-account__trigger"
                aria-label="Menú de cuenta"
              >
                <span className="crm-account__avatar" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="8" r="3.2" />
                    <path d="M5.5 19c.5-3.4 2.8-5.2 6.5-5.2s6 1.8 6.5 5.2" />
                  </svg>
                </span>
                <span className="crm-account__label">Mi cuenta</span>
                <svg
                  className="crm-account__chevron"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="m6 8 4 4 4-4" />
                </svg>
              </summary>
              <div className="crm-account__menu">
                <p className="crm-account__heading">Cuenta</p>
                <Link to="/">Volver al inicio</Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/login", { replace: true });
                  }}
                >
                  Cerrar sesión
                </button>
              </div>
            </details>
          </div>
        </header>

        <main className="crm-container" id="contacts">
          {preview && (
            <p className="react-workspace__notice" role="status">
              Vista previa local: contactos ficticios; los cambios no se guardan
              ni se envían a la API.
            </p>
          )}
          <section className="crm-overview" aria-labelledby="overview-title">
            <p className="crm-overview__eyebrow">Tu espacio de trabajo</p>
            <h2 id="overview-title">Resumen de contactos</h2>
            <p>
              Consulta tu directorio y la actividad reciente desde un solo
              lugar.
            </p>
            <div className="crm-overview__metrics">
              <div>
                <span>Contactos cargados</span>
                <strong>
                  {directory.isLoading
                    ? "…"
                    : directory.error
                      ? "—"
                      : directory.items.length}
                </strong>
                <small>En tu directorio</small>
              </div>
              <div>
                <span>Contactos recientes</span>
                <strong>
                  {recent.isLoading
                    ? "…"
                    : recent.error
                      ? "—"
                      : recent.items.length}
                </strong>
                <small>Hasta los últimos cinco</small>
              </div>
            </div>
          </section>
          {status ? (
            <p className="react-workspace__notice" role="status">
              {status}
            </p>
          ) : null}
          <ContactsDirectory
            contacts={directory.items}
            error={directory.error}
            isLoading={directory.isLoading}
            mode="view"
            onCreate={openCreate}
            onRetry={loadDirectory}
            onSearchChange={setSearchTerm}
            onSelect={(contact, action) => {
              setMutationError("");
              if (
                action === "edit" &&
                !(
                  "userEmail" in contact &&
                  "address" in contact &&
                  "phoneNumber" in contact &&
                  "workNumber" in contact &&
                  "dateOfBirth" in contact
                )
              ) {
                setStatus(
                  "La edición no está disponible: la API aún no proporciona los datos completos del contacto. Así evitamos sobrescribir información existente.",
                );
                return;
              }
              setDialog({ mode: action, contact });
            }}
            searchTerm={searchTerm}
          />
          <RecentContactsDashboard
            contacts={recent.items}
            error={recent.error}
            isLoading={recent.isLoading}
            onRefresh={loadRecent}
          />
          {dialog && dialog.mode !== "delete" && (
            <ContactFormModal
              contact={dialog.contact}
              busy={busy}
              error={mutationError}
              onClose={() => setDialog(null)}
              onSave={saveContact}
            />
          )}
          {dialog?.mode === "delete" && (
            <DeleteContactDialog
              contact={dialog.contact}
              busy={busy}
              error={mutationError}
              onClose={() => setDialog(null)}
              onConfirm={removeContact}
            />
          )}
        </main>

        <footer className="crm-footer">Neckington CRM · Migración React</footer>
      </div>
    </div>
  );
}
