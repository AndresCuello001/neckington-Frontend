import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../services/auth.ts";
import { getSessionDisplayName, getSessionRole } from "../services/session.ts";

export type CrmSection = "contacts" | "agenda" | "portfolio" | "management";

type CrmShellProps = {
  activeSection: CrmSection;
  children: ReactNode;
  preview?: boolean;
  title: string;
};

const sections: Array<{ id: CrmSection; label: string; path: string }> = [
  { id: "contacts", label: "Contactos", path: "/contacts" },
  { id: "agenda", label: "Agenda", path: "/agenda" },
  {
    id: "portfolio",
    label: "Cartera de clientes",
    path: "/client-portfolio",
  },
  { id: "management", label: "Equipo", path: "/management" },
];

function getSectionPath(section: CrmSection, preview: boolean) {
  const path =
    sections.find((item) => item.id === section)?.path ?? "/contacts";
  if (!preview) return path;
  return path === "/contacts" ? "/preview" : `/preview${path}`;
}

export default function CrmShell({
  activeSection,
  children,
  preview = false,
  title,
}: CrmShellProps) {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => window.matchMedia("(max-width: 767px)").matches,
  );
  const viewerName = preview
    ? "Usuario de demostración"
    : (getSessionDisplayName() ?? "Usuario");
  const canManage = !preview && getSessionRole() !== "User";
  const viewerRole = preview
    ? "Vista previa"
    : getSessionRole() === "User"
      ? "Usuario"
      : getSessionRole();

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
          <Link className="crm-brand" to={getSectionPath("contacts", preview)}>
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
        <nav className="crm-sidebar__navigation" aria-label="Módulos del CRM">
          {sections
            .filter((section) => section.id !== "management" || canManage)
            .map((section) => (
              <Link
                aria-current={section.id === activeSection ? "page" : undefined}
                className={`crm-sidebar__link${section.id === activeSection ? " crm-sidebar__link--active" : ""}`}
                key={section.id}
                to={getSectionPath(section.id, preview)}
              >
                <span className="crm-sidebar__link-label">{section.label}</span>
                {(section.id === "agenda" || section.id === "portfolio") && (
                  <span className="crm-sidebar__soon-label">Próximamente</span>
                )}
              </Link>
            ))}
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
                <span className="crm-header__eyebrow">
                  ¡Buen día, {viewerName}!
                </span>
                <h1 className="crm-page-title">{title}</h1>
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
                <span className="crm-account__label">{viewerName}</span>
                <svg
                  className="crm-account__chevron"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="m6 8 4 4 4-4" />
                </svg>
              </summary>
              <div className="crm-account__menu">
                <p className="crm-account__heading">{viewerName}</p>
                <p className="crm-account__role">{viewerRole}</p>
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

        {children}

      </div>
    </div>
  );
}
