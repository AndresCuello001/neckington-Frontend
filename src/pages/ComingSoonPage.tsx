import { Link } from "react-router-dom";
import CrmShell from "../components/CrmShell.tsx";

type ComingSoonPageProps = {
  preview?: boolean;
  section: "agenda" | "portfolio";
};

const content = {
  agenda: {
    title: "Agenda",
    description:
      "Este módulo reunirá las próximas actividades y recordatorios de tus contactos.",
  },
  portfolio: {
    title: "Cartera de clientes",
    description:
      "Este módulo permitirá organizar y consultar la cartera de clientes desde un solo lugar.",
  },
};

export default function ComingSoonPage({
  preview = false,
  section,
}: ComingSoonPageProps) {
  const module = content[section];
  const contactsPath = preview ? "/preview" : "/contacts";

  return (
    <CrmShell activeSection={section} preview={preview} title={module.title}>
      <main className="crm-container" id={section}>
        {preview && (
          <p className="react-workspace__notice" role="status">
            Vista previa local: esta pantalla no está conectada a la API.
          </p>
        )}
        <section className="crm-soon" aria-labelledby="coming-soon-title">
          <p className="crm-soon__eyebrow">PRÓXIMAMENTE</p>
          <h2 id="coming-soon-title">{module.title}</h2>
          <p>{module.description}</p>
          <p className="crm-soon__status">
            La funcionalidad todavía no está disponible en esta versión.
          </p>
          <Link className="btn crm-soon__action" to={contactsPath}>
            Volver a contactos
          </Link>
        </section>
      </main>
    </CrmShell>
  );
}
