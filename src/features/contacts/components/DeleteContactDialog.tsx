import type { Contact } from "../contactTypes";
import Dialog from "./Dialog";
type Props = {
  contact: Contact;
  busy: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
};
export default function DeleteContactDialog({
  contact,
  busy,
  error,
  onClose,
  onConfirm,
}: Props) {
  return (
    <Dialog title="Eliminar contacto" busy={busy} onClose={onClose}>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      <p>
        ¿Deseas eliminar a{" "}
        <strong>
          {[contact.firstName, contact.lastName].filter(Boolean).join(" ") ||
            "este contacto"}
        </strong>
        ?
      </p>
      <p>Esta acción no se puede deshacer.</p>
      <div className="contact-dialog__actions">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onClose}
          disabled={busy}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? "Eliminando…" : "Eliminar contacto"}
        </button>
      </div>
    </Dialog>
  );
}
