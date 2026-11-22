import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ContactsPage from "./pages/ContactsPage.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import AuthPage from "./pages/AuthPage.tsx";
import { getSession } from "./services/auth.ts";

function ProtectedContacts() {
  return getSession() ? <ContactsPage /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        {import.meta.env.DEV && (
          <Route path="/preview" element={<ContactsPage preview />} />
        )}
        <Route
          path="/register"
          element={<AuthPage key="register" mode="register" />}
        />
        <Route path="/contacts" element={<ProtectedContacts />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
