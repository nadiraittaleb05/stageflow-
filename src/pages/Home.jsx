import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, LogOut } from "../components/icons.jsx";
import { getAuthenticatedUser, logout } from "../services/auth.js";

const roleLabels = {
  etudiant: "Espace étudiant",
  entreprise: "Espace entreprise",
  administrateur: "Espace administrateur",
};

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getAuthenticatedUser()
      .then((authenticatedUser) => {
        if (authenticatedUser.role === "admin") {
          navigate("/admin", { replace: true });
          return;
        }
        if (authenticatedUser.role === "entreprise") {
          navigate("/entreprise", { replace: true });
          return;
        }
        if (authenticatedUser.role === "etudiant") {
          navigate("/etudiant", { replace: true });
          return;
        }
        setUser(authenticatedUser);
      })
      .catch((error) => {
        if (error.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setMessage(error.message);
      });
  }, [navigate]);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (!user && !message) {
    return <main className="workspace-loading">Chargement de votre espace...</main>;
  }

  return (
    <div className="workspace-shell">
      <header className="workspace-header">
        <a className="brand" href="/">
          <span className="brand-mark"><ArrowUpRight size={21} /></span>
          <span>Stage<strong>Flow</strong><i>.</i></span>
        </a>
        {user && (
          <button className="workspace-logout" type="button" onClick={handleLogout}>
            <LogOut size={17} /> Déconnexion
          </button>
        )}
      </header>
      <main className="workspace-content">
        {message ? (
          <p className="auth-message" role="alert">{message}</p>
        ) : user && (
          <section className="workspace-card">
            
            <p className="workspace-eyebrow">{roleLabels[user.role] || "Espace StageFlow"}</p>
            <h1>Bonjour, {user.name} !</h1>
            <p>Vous êtes connecté à StageFlow avec le profil {roleLabels[user.role]?.toLowerCase() || user.role}.</p>
            {user.role === "etudiant" && <p>{user.program} · Code étudiant : {user.student_id}</p>}
            {user.role === "entreprise" && <p>{user.company_name} · {user.position}</p>}
          </section>
        )}
      </main>
    </div>
  );
}
