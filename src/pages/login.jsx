import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, LockKeyhole, Mail, Sparkles } from "../components/icons.jsx";
import UicLogo from "../components/UicLogo.jsx";
import FormField from "../components/FormField.jsx";
import { login } from "../services/auth.js";

const Login = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setFieldErrors({});
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const { user } = await login({
        email: formData.get("email"),
        password: formData.get("password"),
        remember: formData.get("remember") === "on",
      });
      navigate(user.role === "entreprise" ? "/entreprise" : user.role === "admin" ? "/admin" : "/etudiant");
    } catch (error) {
      if (error.fields) setFieldErrors(error.fields);
      else setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel auth-panel--visual">
        <div className="auth-badge">
          <UicLogo />
          StageFlow
        </div>

        <h1>
          Reprenez votre
          <span> parcours</span>
        </h1>

        <p>
          Retrouvez vos candidatures, vos offres sauvegardées et votre avancée
          en un seul endroit.
        </p>

        <div className="auth-checklist">
          <div>
            <CheckCircle2 size={18} />
            Suivi de candidature en temps réel
          </div>
          <div>
            <CheckCircle2 size={18} />
            Alertes sur les opportunités adaptées
          </div>
          <div>
            <CheckCircle2 size={18} />
            Accès à votre espace étudiant UIC
          </div>
        </div>
      </div>

      <div className="auth-panel auth-panel--form">
        <div className="auth-card">
          

          <div className="uic-form-heading"><UicLogo /><h2>Connexion</h2></div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <FormField label="Adresse e-mail" icon={Mail} error={fieldErrors.email?.[0]}>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="prenom.nom@uic.ac.ma"
                autoComplete="email"
                required
              />
            </FormField>
            <FormField label="Mot de passe" icon={LockKeyhole} error={fieldErrors.password?.[0]} labelAction={<a href="#">Mot de passe oublié ?</a>}>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Entrez votre mot de passe"
                autoComplete="current-password"
                required
              />
            </FormField>

            <label className="remember-line">
              <input type="checkbox" name="remember" />
              Se souvenir de moi
            </label>

            {message && <p className="auth-message" role="alert">{message}</p>}

            <button type="submit" className="primary-button auth-submit" disabled={submitting}>
              {submitting ? "Connexion..." : "Se connecter"}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-divider">
            <span>ou</span>
          </div>

          <p className="auth-footer-text">
            Nouveau sur StageFlow ? <a href="/register">Créer un compte</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
