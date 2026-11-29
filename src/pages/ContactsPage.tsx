import { useEffect, useState } from "react";
import CrmShell from "../components/CrmShell.tsx";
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
    <CrmShell
      activeSection="contacts"
      preview={preview}
      title="Directorio de contactos"
    >
      <main className="crm-container" id="contacts">
        {preview && (
          <p className="react-workspace__notice" role="status">
            Vista previa local: contactos ficticios; los cambios no se guardan
            ni se envían a la API.
          </p>
        )}
        <section className="crm-overview" aria-labelledby="overview-title">
          <h2 id="overview-title">Resumen de contactos</h2>
          <p>
            Consulta tu directorio y la actividad reciente desde un solo lugar.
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
    </CrmShell>
  );
}
