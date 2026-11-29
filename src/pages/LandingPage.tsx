import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="landing-layout">
      <section className="landing-intro" aria-labelledby="landing-title">
        <Link className="landing-brand" to="/">
          Neckington
        </Link>
        <div className="landing-intro__content">
          <p className="landing-intro__eyebrow">Tu espacio de trabajo</p>
          <h1 id="landing-title">Tus contactos, siempre organizados.</h1>
          <p>
            Gestiona la información de tus clientes desde un único espacio de
            trabajo.
          </p>
          <ul className="landing-intro__benefits">
            <li>Directorios de contactos centralizados.</li>
            <li>Agenda para clientes.</li>
            <li>Cartera para cada uno de tus clientes.</li>
          </ul>
        </div>
      </section>

      <section className="register-panel" aria-labelledby="welcome-title">
        <div className="register-card">
          <p className="register-card__eyebrow">Neckington <span className="register-card__beta">Beta</span></p>
          <h2 id="welcome-title">Bienvenido a Neckington</h2>
          <p className="register-card__description">
            Inicia sesión para acceder a tu espacio de contactos.
          </p>
          <div className="register-access" aria-label="Opciones de acceso">
            <Link className="register-access__option" to="/login"><span>Empresa</span><small>Iniciar sesión</small><span aria-hidden="true">→</span></Link>
            <Link className="register-access__option" to="/login"><span>Cliente</span><small>Iniciar sesión</small><span aria-hidden="true">→</span></Link>
          </div>
          <p className="register-card__login">
            ¿Aún no tienes cuenta? <Link to="/register">Regístrate</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
