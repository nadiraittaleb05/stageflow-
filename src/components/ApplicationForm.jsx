import { useEffect, useRef, useState } from "react";
import FormField from "./FormField.jsx";
import UicLogo from "./UicLogo.jsx";
import { X } from "./icons.jsx";

const steps = ["Identité", "Motivation et CV"];
const identityGroups = [
  [["prenom", "Prénom", 255], ["nom", "Nom", 255]],
  [["cne", "Numéro CNE", 50], ["cni", "Numéro CNI", 50]],
  [["diplomes", "Diplômes", 5000]],
  [["province", "Province", 255], ["ville", "Ville", 255]],
  [["date_naissance", "Date de naissance"], ["lieu_naissance", "Lieu de naissance", 255]],
];
const identityNames = identityGroups.flat().map(([name]) => name);
const today = new Date().toISOString().slice(0, 10);

export default function ApplicationForm({ offer, student, onSubmit, onClose }) {
  const dialog = useRef(null);
  const form = useRef(null);
  const sectionTitle = useRef(null);
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    sectionTitle.current?.focus();
  }, [step]);

  function goToStep(next) {
    setStep(next);
    dialog.current.scrollTop = 0;
  }

  async function advance(event) {
    event.preventDefault();
    if (sending) return;
    const activeFields = form.current.querySelector("fieldset:not([hidden])");
    const invalidField = activeFields.querySelector("input:invalid, textarea:invalid");
    if (invalidField) {
      invalidField.reportValidity();
      return;
    }
    if (step === 0) {
      goToStep(1);
      return;
    }

    const data = new FormData(form.current);
    const cv = data.get("cv");
    if (!cv?.size) data.delete("cv");

    setSending(true);
    setMessage("");
    setErrors({});
    try {
      await onSubmit(data);
    } catch (error) {
      const fieldErrors = error.fields || {};
      setErrors(fieldErrors);
      if (identityNames.some((name) => fieldErrors[name])) {
        goToStep(0);
      } else if (fieldErrors.cv || fieldErrors.motivation) {
        goToStep(1);
      } else {
        setMessage(error.message);
      }
      setSending(false);
    }
  }

  function clearFieldError(event) {
    const name = event.target.name;
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  }

  return (
    <dialog ref={dialog} className="student-modal uic-application-dialog" aria-labelledby="apply-title" onCancel={(event) => {
      event.preventDefault();
      if (!sending) onClose();
    }}>
      <div className="uic-form-heading">
        <UicLogo />
        <div><h2 id="apply-title">Candidature</h2><p>{offer.titre} · {offer.entreprise?.nom || "Entreprise"}</p></div>
      </div>
      <button type="button" className="uic-form-close" aria-label="Fermer" disabled={sending} onClick={onClose}><X size={18} /></button>
      <ol className="uic-form-steps" aria-label="Étapes de candidature">
        {steps.map((name, index) => <li key={name} aria-current={step === index ? "step" : undefined}>{name}</li>)}
      </ol>
      <form ref={form} className="student-form" noValidate onSubmit={advance} onChange={clearFieldError}>
        <h3 className="uic-step-title" ref={sectionTitle} tabIndex={-1}>{steps[step]}</h3>
        <fieldset className="uic-form-section" hidden={step !== 0} aria-label={steps[0]}>
          {identityGroups.map((group) => (
            <div className={group.length > 1 ? "student-form-row" : undefined} key={group[0][0]}>
              {group.map(([name, label, maxLength]) => (
                <FormField key={name} label={label} error={errors[name]?.[0]}>
                  {name === "diplomes"
                    ? <textarea name={name} defaultValue={student?.[name] || ""} rows={3} maxLength={maxLength} required />
                    : <input name={name} type={name === "date_naissance" ? "date" : "text"} max={name === "date_naissance" ? today : undefined} maxLength={maxLength} defaultValue={student?.[name]?.slice(0, maxLength ?? 10) || ""} required />}
                </FormField>
              ))}
            </div>
          ))}
        </fieldset>
        <fieldset className="uic-form-section" hidden={step !== 1} aria-label={steps[1]}>
          <FormField label="Votre motivation" error={errors.motivation?.[0]} hint="20 caractères minimum.">
            <textarea name="motivation" rows={5} minLength={20} maxLength={3000} required />
          </FormField>
          <FormField label="CV pour cette candidature" error={errors.cv?.[0]} hint="PDF de 10 Mo maximum. Sans pièce jointe, le CV du profil reste disponible.">
            <input name="cv" type="file" accept="application/pdf,.pdf" />
          </FormField>
        </fieldset>
        {message && <p className="student-alert" role="alert">{message}</p>}
        <div className="uic-form-actions">
          {step === 1 && <button type="button" className="company-secondary" disabled={sending} onClick={() => goToStep(0)}>Retour</button>}
          <button type="submit" className="student-primary" disabled={sending}>
            {step === 0 ? "Continuer" : sending ? "Envoi…" : "Envoyer ma candidature"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
