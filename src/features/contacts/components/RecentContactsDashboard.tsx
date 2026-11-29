import type { Contact } from "../contactTypes.ts";
function fullName(contact: Contact) {
  return (
    [contact.firstName, contact.lastName].filter(Boolean).join(" ") ||
    "Contacto sin nombre"
  );
}

export default function RecentContactsDashboard({
  contacts,
  error,
  isLoading,
  onRefresh,
}: {
  contacts: Contact[];
  error: Error | null;
  isLoading: boolean;
  onRefresh: () => void;
}) {
  return (
    <section
      className="dashboard-section"
      aria-labelledby="recent-contacts-title"
      id="dashboard"
    >
      <div className="contacts-list">
        <header className="contacts-banner">
          <div>
            <p className="contacts-banner__eyebrow">Actividad reciente</p>
            <div className="contacts-banner__header">
              <h2 className="contacts-banner__title" id="recent-contacts-title">
                Contactos recientes
              </h2>
              <small className="contacts-banner__count">
                {contacts.length}{" "}
                {contacts.length === 1 ? "contacto" : "contactos"}
              </small>
            </div>
            <p className="contacts-banner__description">
              Los últimos cinco contactos agregados a tu directorio.
            </p>
          </div>
          <button
            className="btn contacts-banner__refresh"
            onClick={onRefresh}
            type="button"
          >
            Actualizar actividad
          </button>
        </header>
        {isLoading ? (
          <p
            className="contacts-list__message contacts-list__message--loading"
            role="status"
          >
            Cargando contactos recientes…
          </p>
        ) : null}
        {error ? (
          <div className="react-dashboard__error" role="alert">
            <p>{error.message}</p>
            <button
              className="btn contacts-banner__refresh"
              onClick={onRefresh}
              type="button"
            >
              Reintentar
            </button>
          </div>
        ) : null}
        {!isLoading && !error && contacts.length === 0 ? (
          <p className="contacts-list__message">
            Aún no hay contactos recientes para mostrar.
          </p>
        ) : null}
        {!isLoading && !error && contacts.length > 0 ? (
          <div className="contacts-list__items" role="list">
            {contacts.map((contact) => (
              <article
                className="contact-item"
                key={contact.id}
                role="listitem"
              >
                <div>
                  <p className="contact-item__name">{fullName(contact)}</p>
                  {contact.phoneNumber ? (
                    <p className="contact-item__phone">{contact.phoneNumber}</p>
                  ) : null}
                  {contact.userEmail ? (
                    <p className="contact-item__email">{contact.userEmail}</p>
                  ) : null}
                  {contact.address ? (
                    <p className="contact-item__description">
                      {contact.address}
                    </p>
                  ) : null}
                </div>
                <span className="contact-item__date">Reciente</span>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
