import { useCallback, useEffect, useState } from "react";
import CrmShell from "../components/CrmShell.tsx";
import ContactFormModal from "../features/contacts/components/ContactFormModal.tsx";
import type {
  Contact,
  ContactPayload,
} from "../features/contacts/contactTypes.ts";
import { getSessionRole } from "../services/session.ts";
import {
  changeTeamRole,
  getTeamContacts,
  getTeamUsers,
  updateTeamContact,
  type TeamUser,
} from "../services/managementApi.ts";

const roleLabels: Record<TeamUser["role"], string> = {
  User: "Usuario",
  Supervisor: "Supervisor",
  Admin: "Admin",
};

function fullName(contact: Contact) {
  return `${contact.firstName} ${contact.lastName}`.trim();
}

function hasCompleteDetails(contact: Contact) {
  return (
    "userEmail" in contact &&
    "address" in contact &&
    "phoneNumber" in contact &&
    "workNumber" in contact &&
    "dateOfBirth" in contact
  );
}

export default function ManagementPage() {
  const isAdmin = getSessionRole() === "Admin";
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactsError, setContactsError] = useState("");
  const [editing, setEditing] = useState<Contact | null>(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [roleChoices, setRoleChoices] = useState<
    Record<string, TeamUser["role"]>
  >({});

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getTeamUsers();
      setUsers(result);
      setRoleChoices(
        Object.fromEntries(result.map((user) => [user.id, user.role])),
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No fue posible cargar el equipo.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function selectUser(userId: string) {
    setSelectedId(userId);
    setContacts([]);
    setContactsError("");
    setContactsLoading(true);
    try {
      setContacts(await getTeamContacts(userId));
    } catch (cause) {
      setContactsError(
        cause instanceof Error
          ? cause.message
          : "No fue posible cargar los contactos.",
      );
    } finally {
      setContactsLoading(false);
    }
  }

  async function saveRole(user: TeamUser) {
    const role = roleChoices[user.id];
    if (!role || role === user.role || busy) return;
    setBusy(true);
    setStatus("");
    try {
      await changeTeamRole(user.id, role);
      setStatus(
        `Rol de ${user.displayName || user.email} actualizado a ${roleLabels[role]}.`,
      );
      await loadUsers();
    } catch (cause) {
      setStatus(
        cause instanceof Error
          ? cause.message
          : "No fue posible cambiar el rol.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveContact(data: ContactPayload) {
    if (!selectedId || !editing || busy) return;
    setBusy(true);
    setFormError("");
    try {
      await updateTeamContact(selectedId, editing.id, data);
      setEditing(null);
      setStatus("Contacto actualizado correctamente.");
      await selectUser(selectedId);
    } catch (cause) {
      setFormError(
        cause instanceof Error
          ? cause.message
          : "No fue posible guardar el contacto.",
      );
    } finally {
      setBusy(false);
    }
  }

  const selectedUser = users.find((user) => user.id === selectedId);
  const maxCount = Math.max(1, ...users.map((user) => user.contactCount));

  return (
    <CrmShell activeSection="management" title="Gestión del equipo">
      <main className="crm-container team-page" id="management">
        <header className="team-page__intro">
          <div>
            <h2>Contactos por usuario</h2>
            <p>
              Cantidad de contactos registrados en el directorio de cada cuenta.
            </p>
          </div>
          <button
            className="btn btn-outline-secondary"
            disabled={loading}
            onClick={() => void loadUsers()}
            type="button"
          >
            Actualizar
          </button>
        </header>

        {status && (
          <p className="react-workspace__notice" role="status">
            {status}
          </p>
        )}
        {loading && (
          <p className="team-page__state" role="status">
            Cargando usuarios y contactos…
          </p>
        )}
        {error && (
          <div
            className="team-page__state team-page__state--error"
            role="alert"
          >
            <p>{error}</p>
            <button
              className="btn btn-outline-danger"
              onClick={() => void loadUsers()}
              type="button"
            >
              Reintentar
            </button>
          </div>
        )}
        {!loading && !error && users.length === 0 && (
          <p className="team-page__state">Aún no hay usuarios registrados.</p>
        )}
        {!loading && !error && users.length > 0 && (
          <>
            <section className="team-panel" aria-labelledby="team-chart-title">
              <div className="team-panel__heading">
                <h3 id="team-chart-title">Distribución del equipo</h3>
                <span>
                  {users.length} {users.length === 1 ? "usuario" : "usuarios"}
                </span>
              </div>
              <div
                className="team-chart"
                role="list"
                aria-label="Contactos registrados por usuario"
              >
                {users.map((user) => (
                  <div
                    className="team-chart__row"
                    key={user.id}
                    role="listitem"
                  >
                    <button
                      className="team-chart__name"
                      onClick={() => void selectUser(user.id)}
                      type="button"
                    >
                      {user.displayName || user.email}
                    </button>
                    <div className="team-chart__track" aria-hidden="true">
                      <span
                        style={{
                          width: `${user.contactCount === 0 ? 0 : Math.max(3, (user.contactCount / maxCount) * 100)}%`,
                        }}
                      />
                    </div>
                    <strong aria-label={`${user.contactCount} contactos`}>
                      {user.contactCount}
                    </strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="team-panel" aria-labelledby="team-users-title">
              <div className="team-panel__heading">
                <h3 id="team-users-title">Usuarios registrados</h3>
                <span>
                  {isAdmin
                    ? "Administra roles y contactos"
                    : "Consulta y edita contactos"}
                </span>
              </div>
              <div className="table-responsive">
                <table className="table team-table">
                  <thead>
                    <tr>
                      <th scope="col">Usuario</th>
                      <th scope="col">Rol</th>
                      <th scope="col">Contactos</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <strong>{user.displayName || user.email}</strong>
                          <small>{user.email}</small>
                        </td>
                        <td>
                          {isAdmin && user.role !== "Admin" ? (
                            <div className="team-table__role">
                              <label
                                className="visually-hidden"
                                htmlFor={`role-${user.id}`}
                              >
                                Rol de {user.displayName || user.email}
                              </label>
                              <select
                                id={`role-${user.id}`}
                                className="form-select"
                                value={roleChoices[user.id] ?? user.role}
                                disabled={busy}
                                onChange={(event) =>
                                  setRoleChoices((current) => ({
                                    ...current,
                                    [user.id]: event.target
                                      .value as TeamUser["role"],
                                  }))
                                }
                              >
                                <option value="User">Usuario</option>
                                <option value="Supervisor">Supervisor</option>
                                <option value="Admin">Admin</option>
                              </select>
                              {roleChoices[user.id] !== user.role && (
                                <button
                                  className="btn btn-sm btn-dark"
                                  disabled={busy}
                                  onClick={() => void saveRole(user)}
                                  type="button"
                                >
                                  Guardar
                                </button>
                              )}
                            </div>
                          ) : (
                            roleLabels[user.role]
                          )}
                        </td>
                        <td>{user.contactCount}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => void selectUser(user.id)}
                            type="button"
                          >
                            Ver contactos
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {selectedUser && (
          <section className="team-panel" aria-labelledby="team-contacts-title">
            <div className="team-panel__heading">
              <div>
                <h3 id="team-contacts-title">
                  Contactos de {selectedUser.displayName || selectedUser.email}
                </h3>
                <span>{selectedUser.contactCount} registrados</span>
              </div>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => void selectUser(selectedUser.id)}
                type="button"
              >
                Actualizar lista
              </button>
            </div>
            {contactsLoading && (
              <p className="team-page__state" role="status">
                Cargando contactos…
              </p>
            )}
            {contactsError && (
              <p
                className="team-page__state team-page__state--error"
                role="alert"
              >
                {contactsError}
              </p>
            )}
            {!contactsLoading && !contactsError && contacts.length === 0 && (
              <p className="team-page__state">
                Este usuario aún no ha registrado contactos.
              </p>
            )}
            {!contactsLoading && !contactsError && contacts.length > 0 && (
              <div className="table-responsive">
                <table className="table team-table">
                  <thead>
                    <tr>
                      <th scope="col">Contacto</th>
                      <th scope="col">Correo</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts.map((contact) => (
                      <tr key={contact.id}>
                        <td>{fullName(contact)}</td>
                        <td>{contact.userEmail || "—"}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-dark"
                            disabled={!hasCompleteDetails(contact)}
                            onClick={() => {
                              setFormError("");
                              setEditing(contact);
                            }}
                            type="button"
                          >
                            Editar
                          </button>
                          {!hasCompleteDetails(contact) && (
                            <small> La API no entregó todos los campos.</small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
        {editing && (
          <ContactFormModal
            key={editing.id}
            contact={editing}
            busy={busy}
            error={formError}
            onClose={() => setEditing(null)}
            onSave={(data) => void saveContact(data)}
          />
        )}
      </main>
    </CrmShell>
  );
}
