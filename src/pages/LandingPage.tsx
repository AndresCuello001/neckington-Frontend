import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="landing-layout">
      <section className="landing-intro" aria-labelledby="landing-title">
        <Link className="landing-brand" to="/">
          Neckington
        </Link>
        <div className="landing-intro__content">
          <p className="landing-intro__eyebrow">CRM para equipos</p>
          <h1 id="landing-title">Tus contactos, siempre organizados.</h1>
          <p>
            Gestiona la información de tus clientes desde un único espacio de
            trabajo.
          </p>
          <ul className="landing-intro__benefits">
            <li>Directorio de contactos centralizado.</li>
            <li>Operaciones claras para crear, editar y eliminar.</li>
            <li>Actividad reciente disponible para el equipo.</li>
          </ul>
        </div>
      </section>

      <section className="register-panel" aria-labelledby="migration-title">
        <div className="register-card">
          <p className="register-card__eyebrow">Migración React</p>
          <h2 id="migration-title">CRM en construcción</h2>
          <p className="register-card__description">
            La primera fase React ya incluye rutas, la carcasa del CRM, cards
            reutilizables y actividad reciente.
          </p>
          <Link className="btn register-form__submit" to="/login">
            Iniciar sesión
          </Link>
          <p className="register-card__login">
            <Link to="/register">Crear cuenta</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
