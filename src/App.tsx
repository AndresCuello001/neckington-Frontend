import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ComingSoonPage from "./pages/ComingSoonPage.tsx";
import ContactsPage from "./pages/ContactsPage.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import AuthPage from "./pages/AuthPage.tsx";
import ManagementPage from "./pages/ManagementPage.tsx";
import { getSession } from "./services/auth.ts";
import { getSessionRole } from "./services/session.ts";

function ProtectedContacts() {
  return getSession() ? <ContactsPage /> : <Navigate to="/login" replace />;
}

function ProtectedComingSoon({ section }: { section: "agenda" | "portfolio" }) {
  return getSession() ? (
    <ComingSoonPage section={section} />
  ) : (
    <Navigate to="/login" replace />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        {import.meta.env.DEV && (
          <>
            <Route path="/preview" element={<ContactsPage preview />} />
            <Route
              path="/preview/agenda"
              element={<ComingSoonPage preview section="agenda" />}
            />
            <Route
              path="/preview/client-portfolio"
              element={<ComingSoonPage preview section="portfolio" />}
            />
          </>
        )}
        <Route
          path="/register"
          element={<AuthPage key="register" mode="register" />}
        />
        <Route path="/contacts" element={<ProtectedContacts />} />
        <Route
          path="/management"
          element={
            getSession() ? (
              getSessionRole() === "User" ? (
                <Navigate to="/contacts" replace />
              ) : (
                <ManagementPage />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/agenda"
          element={<ProtectedComingSoon section="agenda" />}
        />
        <Route
          path="/client-portfolio"
          element={<ProtectedComingSoon section="portfolio" />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
