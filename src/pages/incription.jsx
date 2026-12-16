import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  GraduationCap,
  LockKeyhole,
  Mail,
  UserRound,
} from "../components/icons.jsx";
import UicLogo from "../components/UicLogo.jsx";
import FormField from "../components/FormField.jsx";
import { register } from "../services/auth.js";

const benefits = {
  etudiant: ["Consulter les offres de stage", "Suivre vos candidatures", "Soumettre vos travaux dans le planning partagé"],
  entreprise: ["Publier vos offres de stage", "Gérer les candidatures reçues", "Attribuer des tâches et valider les travaux"],
};

const Inscription = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const role = searchParams.get("role") === "entreprise" ? "entreprise" : "etudiant";
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function selectRole(role) {
    setMessage("");
    setFieldErrors({});
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("role", role);
    setSearchParams(nextParams, { replace: true, preventScrollReset: true });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setFieldErrors({});
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const details = Object.fromEntries(formData.entries());
    details.role = role;

    try {
      const { user } = await register(details);
      navigate(user.role === "entreprise" ? "/entreprise" : "/etudiant");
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
          Créez votre
          <span> compte</span>
        </h1>

        <p>
          {role === "entreprise" ? "Ouvrez votre espace entreprise et accompagnez vos stagiaires." : "Ouvrez votre espace étudiant pour trouver et suivre votre stage."}
        </p>

        <div className="auth-checklist">
          {benefits[role].map((benefit) => (
            <div key={benefit}><CheckCircle2 size={18} /> {benefit}</div>
          ))}
        </div>
      </div>

      <div className="auth-panel auth-panel--form">
        <div className="auth-card">
          

          <div className="uic-form-heading"><UicLogo /><h2>Créer mon compte</h2></div>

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
                    onChange={() => selectRole("etudiant")}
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
                    onChange={() => selectRole("entreprise")}
                  />
                  <Building2 size={18} />
                  <span>Entreprise</span>
                </label>
                
              </div>
              {fieldErrors.role && <small className="uic-field-error" role="alert">{fieldErrors.role[0]}</small>}
            </fieldset>

            <FormField label="Nom complet" icon={UserRound} error={fieldErrors.name?.[0]}>
              <input id="name" name="name" type="text" placeholder="Votre nom complet" required />
            </FormField>

            {role === "etudiant" && (
              <>
                <FormField label="Code étudiant" icon={GraduationCap} error={fieldErrors.student_id?.[0]}>
                  <input id="student-id" name="student_id" type="text" placeholder="Votre code étudiant" required />
                </FormField>
                <FormField label="Filière" icon={GraduationCap} error={fieldErrors.program?.[0]}>
                  <input id="program" name="program" type="text" placeholder="Ex. Informatique " required />
                </FormField>
              </>
            )}

            {role === "entreprise" && (
              <>
                <FormField label="Nom de l’entreprise" icon={Building2} error={fieldErrors.company_name?.[0]}>
                  <input id="company" name="company_name" type="text" placeholder="Nom de votre entreprise" required />
                </FormField>
                <FormField label="Votre fonction" icon={BriefcaseBusiness} error={fieldErrors.position?.[0]}>
                  <input id="position" name="position" type="text" placeholder="Ex. Responsable RH" required />
                </FormField>
              </>
            )}

            
            <FormField label="Adresse email" icon={Mail} error={fieldErrors.email?.[0]}>
              <input id="email" name="email" type="email" placeholder={role === "entreprise" ? "prenom.nom@entreprise.ma" : "prenom.nom@uic.ac.ma"} autoComplete="email" required />
            </FormField>

            <FormField label="Mot de passe" icon={LockKeyhole} error={fieldErrors.password?.[0]}>
              <input id="password" name="password" type="password" placeholder="Créez un mot de passe" autoComplete="new-password" required />
            </FormField>

            <FormField label="Confirmer le mot de passe" icon={LockKeyhole} error={fieldErrors.password_confirmation?.[0]}>
              <input id="confirm-password" name="password_confirmation" type="password" placeholder="Confirmez votre mot de passe" autoComplete="new-password" required />
            </FormField>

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
