import { useState, type FormEvent } from "react";
import type { Contact, ContactPayload } from "../contactTypes";
import Dialog from "./Dialog";

type Props = {
  contact: Contact | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onSave: (data: ContactPayload) => void;
};

export default function ContactFormModal({
  contact,
  busy,
  error,
  onClose,
  onSave,
}: Props) {
  const [values, setValues] = useState({
    firstName: contact?.firstName ?? "",
    lastName: contact?.lastName ?? "",
    userEmail: contact?.userEmail ?? "",
    phoneNumber: contact?.phoneNumber ?? "",
    workNumber: contact?.workNumber ?? "",
    address: contact?.address ?? "",
    dateOfBirth: contact?.dateOfBirth?.slice(0, 10) ?? "",
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      userEmail: values.userEmail.trim(),
      address: values.address.trim(),
      phoneNumber: values.phoneNumber.trim() || null,
      workNumber: values.workNumber.trim() || null,
      dateOfBirth: values.dateOfBirth ? `${values.dateOfBirth}T00:00:00` : null,
    });
  }
  return (
    <Dialog
      title={contact ? "Editar contacto" : "Agregar contacto"}
      onClose={onClose}
      busy={busy}
    >
      <form onSubmit={submit}>
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        <div className="contact-fields">
          {(
            [
              ["firstName", "Nombre", "text", true, 60],
              ["lastName", "Apellido", "text", true, 60],
              ["userEmail", "Correo electrónico", "email", true, 120],
              ["phoneNumber", "Teléfono", "tel", false, 10],
              ["workNumber", "Teléfono laboral", "tel", false, 20],
              ["address", "Dirección", "text", true, 60],
              ["dateOfBirth", "Fecha de nacimiento", "date", false, undefined],
            ] as const
          ).map(([key, label, type, required, maxLength], index) => (
            <div key={key}>
              <label className="form-label" htmlFor={`field-${key}`}>
                {label}
                {required ? " *" : " (opcional)"}
              </label>
              <input
                autoFocus={index === 0}
                className="form-control"
                id={`field-${key}`}
                type={type}
                required={required}
                maxLength={maxLength}
                minLength={
                  key === "firstName" || key === "lastName"
                    ? 2
                    : key === "phoneNumber" && values.phoneNumber
                      ? 7
                      : undefined
                }
                value={values[key]}
                onChange={(event) =>
                  setValues({ ...values, [key]: event.target.value })
                }
              />
            </div>
          ))}
        </div>
        <div className="contact-dialog__actions">
          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={onClose}
            disabled={busy}
          >
            Cancelar
          </button>
          <button className="btn btn-dark" disabled={busy} type="submit">
            {busy
              ? "Guardando…"
              : contact
                ? "Guardar cambios"
                : "Guardar contacto"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
