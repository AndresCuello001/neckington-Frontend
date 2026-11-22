import type { Contact, DirectoryMode } from "../contactTypes.ts";
function fullName(contact: Contact) {
  return (
    [contact.firstName, contact.lastName].filter(Boolean).join(" ") ||
    "Contacto sin nombre"
  );
}

function matchesSearch(contact: Contact, term: string) {
  const content = [
    contact.firstName,
    contact.lastName,
    contact.userEmail,
    contact.phoneNumber,
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase();

  return content.includes(term.toLocaleLowerCase());
}

const directoryTitles = {
  delete: "Selecciona un contacto para eliminar",
  edit: "Selecciona un contacto para editar",
  search: "Buscar contacto",
  view: "Todos los contactos",
};

export default function ContactsDirectory({
  error,
  isLoading,
  mode,
  onRetry,
  onSelect,
  onCreate,
  onSearchChange,
  searchTerm,
  contacts,
}: {
  error: Error | null;
  isLoading: boolean;
  mode: DirectoryMode;
  onRetry: () => void;
  onSelect: (contact: Contact, action: "edit" | "delete") => void;
  onCreate: () => void;
  onSearchChange: (value: string) => void;
  searchTerm: string;
  contacts: Contact[];
}) {
  const filteredContacts = contacts.filter((contact) =>
    matchesSearch(contact, searchTerm),
  );

  return (
    <section
      aria-labelledby="contacts-directory-title"
      className="react-directory"
    >
      <header className="react-directory__header">
        <div>
          <p className="contacts-directory-modal__eyebrow">Directorio</p>
          <h2 id="contacts-directory-title">{directoryTitles[mode]}</h2>
        </div>
        <button className="btn btn-dark" onClick={onCreate} type="button">
          + Agregar contacto
        </button>
      </header>

      <div className="react-directory__body">
        <div className="contacts-directory__toolbar">
          <div>
            <label
              className="visually-hidden"
              htmlFor="contacts-directory-search"
            >
              Buscar contactos
            </label>
            <input
              className="form-control contacts-directory__search"
              id="contacts-directory-search"
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar por nombre, correo o teléfono"
              type="search"
              value={searchTerm}
            />
          </div>
          <p className="contacts-directory__count">
            {filteredContacts.length}{" "}
            {filteredContacts.length === 1 ? "contacto" : "contactos"}
          </p>
        </div>

        {isLoading ? (
          <p
            className="contacts-directory__message contacts-directory__message--loading"
            role="status"
          >
            Cargando todos los contactos…
          </p>
        ) : null}

        {error ? (
          <div className="react-directory__error" role="alert">
            <p>{error.message}</p>
            <button
              className="btn contacts-directory__select-button"
              onClick={onRetry}
              type="button"
            >
              Reintentar
            </button>
          </div>
        ) : null}

        {!isLoading && !error && filteredContacts.length === 0 ? (
          <p className="contacts-directory__message">
            {searchTerm
              ? "No encontramos contactos con esa búsqueda."
              : "Todavía no hay contactos agendados."}
          </p>
        ) : null}

        {!isLoading && !error && filteredContacts.length > 0 ? (
          <div className="table-responsive contacts-directory__table-wrapper">
            <table className="table contacts-directory__table">
              <thead>
                <tr>
                  <th scope="col">Contacto</th>
                  <th scope="col">Correo</th>
                  <th scope="col">Teléfono</th>
                  <th scope="col">Dirección</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((contact) => (
                  <tr key={contact.id}>
                    <td className="contacts-directory__name">
                      {fullName(contact)}
                    </td>
                    <td>{contact.userEmail || "—"}</td>
                    <td>{contact.phoneNumber || "—"}</td>
                    <td>{contact.address || "—"}</td>
                    <td>
                      <button
                        aria-label={`Editar: ${fullName(contact)}`}
                        className="btn contacts-directory__select-button"
                        onClick={() => onSelect(contact, "edit")}
                        type="button"
                      >
                        Editar
                      </button>{" "}
                      <button
                        aria-label={`Eliminar: ${fullName(contact)}`}
                        className="btn contacts-directory__select-button"
                        onClick={() => onSelect(contact, "delete")}
                        type="button"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
}
