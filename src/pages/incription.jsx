import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  GraduationCap,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from "../components/icons.jsx";
import { register } from "../services/auth.js";

const Inscription = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState("etudiant");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const details = Object.fromEntries(formData.entries());
    details.role = role;

    try {
      const { user } = await register(details);
      navigate(user.role === "entreprise" ? "/entreprise" : "/etudiant");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel auth-panel--visual">
        <div className="auth-badge">
          
          StageFlow
        </div>

        <h1>
          Créez votre
          <span> compte</span>
        </h1>

        <p>
          Ouvrez votre espace et commencez à construire votre avenir
          professionnel dès aujourd’hui.
        </p>

        <div className="auth-checklist">
          <div>
            <CheckCircle2 size={18} />
            Accès à toutes les offres adaptées
          </div>
          <div>
            <CheckCircle2 size={18} />
            Suivi clair de votre parcours
          </div>
          <div>
            <CheckCircle2 size={18} />
            Communication rapide avec les structures
          </div>
        </div>
      </div>

      <div className="auth-panel auth-panel--form">
        <div className="auth-card">
          

          <h2>Créer mon compte</h2>

          <form className="auth-form" onSubmit={handleSubmit}>
            <fieldset className="role-fieldset">
              <legend>Je suis</legend>
              <div className="role-options">
                <label className={role === "etudiant" ? "role-option is-selected" : "role-option"}>
                  <input
                    type="radio"
                    name="role"
                    value="etudiant"
                    checked={role === "etudiant"}
                    onChange={() => setRole("etudiant")}
                  />
                  <GraduationCap size={18} />
                  <span>Étudiant(e)</span>
                </label>
                <label className={role === "entreprise" ? "role-option is-selected" : "role-option"}>
                  <input
                    type="radio"
                    name="role"
                    value="entreprise"
                    checked={role === "entreprise"}
                    onChange={() => setRole("entreprise")}
                  />
                  <Building2 size={18} />
                  <span>Entreprise</span>
                </label>
                
              </div>
            </fieldset>

            <label htmlFor="name">Nom complet</label>
            <div className="input-wrap auth-input-wrap">
              <UserRound size={18} />
              <input id="name" name="name" type="text" placeholder="Votre nom complet" required />
            </div>

            {role === "etudiant" && (
              <>
                <label htmlFor="student-id">Code étudiant</label>
                <div className="input-wrap auth-input-wrap">
                  <GraduationCap size={18} />
                  <input id="student-id" name="student_id" type="text" placeholder="Votre code étudiant" required />
                </div>
                <label htmlFor="program">Filière </label>
                <div className="input-wrap auth-input-wrap">
                  <GraduationCap size={18} />
                  <input id="program" name="program" type="text" placeholder="Ex. Informatique " required />
                </div>
              </>
            )}

            {role === "entreprise" && (
              <>
                <label htmlFor="company">Nom de l’entreprise</label>
                <div className="input-wrap auth-input-wrap">
                  <Building2 size={18} />
                  <input id="company" name="company_name" type="text" placeholder="Nom de votre entreprise" required />
                </div>
                <label htmlFor="position">Votre fonction</label>
                <div className="input-wrap auth-input-wrap">
                  <BriefcaseBusiness size={18} />
                  <input id="position" name="position" type="text" placeholder="Ex. Responsable RH" required />
                </div>
              </>
            )}

            
            <label htmlFor="email">Adresse email</label>
            <div className="input-wrap auth-input-wrap">
              <Mail size={18} />
              <input id="email" name="email" type="email" placeholder="prenom.nom@uic.ac.ma" autoComplete="email" required />
            </div>

            <label htmlFor="password">Mot de passe</label>
            <div className="input-wrap auth-input-wrap">
              <LockKeyhole size={18} />
              <input id="password" name="password" type="password" placeholder="Créez un mot de passe" autoComplete="new-password" required />
            </div>

            <label htmlFor="confirm-password">Confirmer le mot de passe</label>
            <div className="input-wrap auth-input-wrap">
              <LockKeyhole size={18} />
              <input id="confirm-password" name="password_confirmation" type="password" placeholder="Confirmez votre mot de passe" autoComplete="new-password" required />
            </div>

            <label className="remember-line">
              <input type="checkbox" required />
              J’accepte les conditions d’utilisation
            </label>

            {message && <p className="auth-message" role="alert">{message}</p>}

            <button type="submit" className="primary-button auth-submit" disabled={submitting}>
              {submitting ? "Création..." : "Créer mon compte"}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="auth-footer-text">
            Vous avez déjà un compte ? <a href="/login">Se connecter</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Inscription;
