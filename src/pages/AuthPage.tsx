import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login, register } from "../services/auth.ts";

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmation: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isRegister && values.password !== values.confirmation) {
      setError("Las contraseñas deben coincidir.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (isRegister) {
        await register({
          displayName: values.displayName.trim(),
          email: values.email.trim(),
          password: values.password,
        });
        navigate("/login", { state: { registered: true } });
      } else {
        await login({ email: values.email.trim(), password: values.password });
        navigate("/contacts", { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible completar la solicitud.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page__content">
      <div className="auth-layout">
        <section className="auth-card" aria-labelledby="auth-title">
          <Link className="auth-brand" to="/">
            Neckington
          </Link>
          <p className="auth-card__eyebrow">
            Tu espacio de contacto y agenda en un solo lugar
          </p>
          <h1 id="auth-title" className="auth-card__title">
            {isRegister ? "Crear cuenta" : "Iniciar sesión"}
          </h1>
          <p className="auth-card__description">
            {isRegister
              ? "Completa tus datos para comenzar."
              : "Ingresa tus credenciales para continuar."}
          </p>
          <form className="auth-form" onSubmit={submit}>
            {!isRegister && location.state?.registered && (
              <div role="status" className="alert alert-success">
                Cuenta creada. Ahora inicia sesión.
              </div>
            )}
            {error && (
              <div role="alert" className="alert alert-danger">
                {error}
              </div>
            )}
            {isRegister && (
              <div>
                <label className="form-label" htmlFor="displayName">
                  Nombre
                </label>
                <input
                  className="form-control"
                  id="displayName"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={values.displayName}
                  onChange={(e) =>
                    setValues({ ...values, displayName: e.target.value })
                  }
                />
              </div>
            )}
            <div>
              <label className="form-label" htmlFor="email">
                Correo electrónico
              </label>
              <input
                className="form-control"
                id="email"
                type="email"
                required
                autoComplete="email"
                value={values.email}
                onChange={(e) =>
                  setValues({ ...values, email: e.target.value })
                }
              />
            </div>
            <div>
              <label className="form-label" htmlFor="password">
                Contraseña
              </label>
              <input
                className="form-control"
                id="password"
                type="password"
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={values.password}
                onChange={(e) =>
                  setValues({ ...values, password: e.target.value })
                }
              />
            </div>
            {isRegister && (
              <div>
                <label className="form-label" htmlFor="confirmation">
                  Confirmar contraseña
                </label>
                <input
                  className="form-control"
                  id="confirmation"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={values.confirmation}
                  onChange={(e) =>
                    setValues({ ...values, confirmation: e.target.value })
                  }
                />
              </div>
            )}
            <button className="btn auth-form__submit" disabled={busy}>
              {busy
                ? "Procesando…"
                : isRegister
                  ? "Crear cuenta"
                  : "Iniciar sesión"}
            </button>
          </form>
          <p className="auth-card__register">
            {isRegister ? "¿Ya tienes cuenta? " : "¿Aún no tienes cuenta? "}
            <Link to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Inicia sesión" : "Regístrate"}
            </Link>
          </p>
        </section>
        <aside
          className="auth-visual"
          aria-label="Información sobre Neckington"
        >
          <div className="auth-visual__content">
            <p className="auth-visual__eyebrow">NECKINGTON · VERSIÓN BETA</p>
            <h2>Las buenas relaciones comienzan con una buena organización.</h2>
            <p>Tu directorio, en un espacio claro y siempre a mano.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
