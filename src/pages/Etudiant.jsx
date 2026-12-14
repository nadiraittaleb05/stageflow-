import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Search,
  UserRound,
  X,
} from "../components/icons.jsx";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/auth.js";
import {
  applyToOffer,
  downloadStudentCv,
  getStudentApplications,
  getStudentOffers,
  getStudentProfile,
  updateStudentProfile,
  uploadStudentCv,
} from "../services/etudiant.js";
import "../styles/etudiant.css";

const tabs = [
  { id: "offres", label: "Offres de stage", icon: BriefcaseBusiness },
  { id: "candidatures", label: "Mes candidatures", icon: FileText },
  { id: "profil", label: "Mon profil & expériences", icon: UserRound },
];

const statusLabels = {
  EN_ATTENTE: "En attente",
  ACCEPTEE: "Acceptée",
  EN_COURS: "Stage en cours",
  TERMINE: "Terminé",
  REFUSEE: "Refusée",
};

function formatDate(date) {
  return date ? new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("fr-FR") : "À définir";
}

function getStudentName(profile) {
  return `${profile?.etudiant?.prenom || ""} ${profile?.etudiant?.nom || ""}`.trim()
    || profile?.user?.name
    || "Étudiant";
}

function getExperienceName(application) {
  return `${application.offre?.entreprise?.nom || "Entreprise"} · ${application.offre?.titre || "Stage"}`;
}

export default function Etudiant() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("offres");
  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [applicationTarget, setApplicationTarget] = useState(null);

  const refresh = useCallback(async () => {
    const [offerData, applicationData, profileData] = await Promise.all([
      getStudentOffers(),
      getStudentApplications(),
      getStudentProfile(),
    ]);
    setOffers(offerData);
    setApplications(applicationData);
    setProfile(profileData);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getStudentOffers(),
      getStudentApplications(),
      getStudentProfile(),
    ])
      .then(([offerData, applicationData, profileData]) => {
        if (!active) return;
        setOffers(offerData);
        setApplications(applicationData);
        setProfile(profileData);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        if (error.status === 403) {
          navigate("/home", { replace: true });
          return;
        }
        setMessage(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const filteredOffers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    if (!query) return offers;
    return offers.filter((offer) =>
      `${offer.titre} ${offer.description} ${offer.entreprise?.nom || ""} ${offer.lieu || ""} ${offer.competences || ""}`
        .toLocaleLowerCase("fr")
        .includes(query)
    );
  }, [offers, search]);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitApplication(event) {
    event.preventDefault();
    if (!applicationTarget) return;
    const formData = new FormData(event.currentTarget);
    const cv = formData.get("cv");
    if (!(cv instanceof File) || cv.size === 0) {
      formData.delete("cv");
    }
    setBusy(true);
    setMessage("");
    setSuccess("");
    try {
      await applyToOffer(applicationTarget.id, formData);
      setApplicationTarget(null);
      await refresh();
      setSuccess("Votre candidature a bien été envoyée.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const cv = formData.get("cv");
    setBusy(true);
    setMessage("");
    setSuccess("");
    try {
      const updatedProfile = await updateStudentProfile({
        prenom: formData.get("prenom"),
        nom: formData.get("nom"),
        telephone: formData.get("telephone") || null,
        filiere: formData.get("filiere") || null,
        niveau: formData.get("niveau") || null,
        cne: formData.get("cne") || null,
        cni: formData.get("cni") || null,
        diplomes: formData.get("diplomes") || null,
        province: formData.get("province") || null,
        ville: formData.get("ville") || null,
        date_naissance: formData.get("date_naissance") || null,
        lieu_naissance: formData.get("lieu_naissance") || null,
      });
      if (cv instanceof File && cv.size > 0) {
        await uploadStudentCv(cv);
      }
      setProfile(updatedProfile);
      if (cv instanceof File && cv.size > 0) {
        const refreshedProfile = await getStudentProfile();
        setProfile(refreshedProfile);
      }
      setSuccess("Votre profil a été mis à jour.");
      form.elements.namedItem("cv").value = "";
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function downloadCv() {
    try {
      const blob = await downloadStudentCv();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "mon-cv.pdf";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (loading && !profile && !message) {
    return <main className="student-loading min-h-screen bg-[#f1f8fc] px-5 py-16 text-center text-[#60798b]">Chargement de votre espace…</main>;
  }

  const experiences = profile?.experiences || [];

  return (
    <div className="student-shell min-h-screen bg-gradient-to-b from-[#f1f8fc] via-[#f8fbfd] to-[#f7fafc] text-[#153752]">
      <header className="student-header sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-[#e4eef4] bg-white px-5 shadow-[0_4px_18px_rgba(18,56,82,0.035)] sm:px-8 lg:px-[6vw]">
        <a className="brand inline-flex items-center gap-2.5 whitespace-nowrap text-[22px] font-extrabold leading-none tracking-[-1.2px] text-[#123b55]" href="/etudiant" aria-label="StageFlow, espace étudiant">
          <span>Stage<strong className="text-[#168bc9]">Flow</strong></span>
        </a>
        <div className="student-header-actions">
          <button type="button" className="student-logout inline-flex min-h-10 items-center justify-center rounded-[10px] border border-[#dce8ef] bg-white px-4 text-sm font-bold text-[#35576d] transition hover:border-[#b9dced] hover:bg-[#f5fbff] hover:text-[#087fb5] sm:px-5" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="student-main mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="student-welcome mb-7 flex flex-col items-start justify-between gap-6 rounded-[22px] border border-[#dcecf5] bg-[radial-gradient(ellipse_at_100%_0,rgba(177,225,247,0.34),transparent_46%),linear-gradient(120deg,#fff,#f5fbff)] p-6 shadow-[0_14px_36px_rgba(18,56,82,0.055)] sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="student-eyebrow">ESPACE ÉTUDIANT</p>
            <h1 className="m-0 text-3xl font-extrabold tracking-[-0.045em] text-[#123b55] sm:text-4xl">{getStudentName(profile)}</h1>
            <p>Découvrez des stages, suivez vos candidatures et valorisez votre expérience.</p>
          </div>
        </div>

        <nav className="student-tabs mb-6 flex gap-1.5 overflow-x-auto rounded-[14px] border border-[#e2edf3] bg-white p-1.5 shadow-[0_7px_22px_rgba(18,56,82,0.035)]" aria-label="Espace étudiant">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={`student-tab inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-semibold transition ${tab === id ? "active bg-[#eaf6fb] text-[#0875a5]" : "text-[#66798d] hover:bg-[#f4f9fc] hover:text-[#285a75]"}`} onClick={() => { setTab(id); setMessage(""); setSuccess(""); }}>
              <Icon size={18} /> {label}
              {id === "offres" && <span>{offers.length}</span>}
              {id === "candidatures" && <span>{applications.length}</span>}
            </button>
          ))}
        </nav>

        {message && <p className="student-alert" role="alert">{message}</p>}
        {success && <p className="student-success" role="status">{success}</p>}

        {tab === "offres" && (
          <>
            <div className="student-section-heading">
              <div>
                <h2>Offres disponibles</h2>
                <p>Postulez aux opportunités qui correspondent à votre parcours.</p>
              </div>
              <label className="student-search">
                <Search size={17} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher une offre" />
              </label>
            </div>
            <section className="student-offer-grid grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredOffers.map((offer) => (
                <article className="student-card rounded-[17px] border border-[#e1ebf1] bg-white p-5 shadow-[0_9px_26px_rgba(18,56,82,0.045)] transition duration-200 hover:-translate-y-0.5 hover:border-[#cfe4ef] hover:shadow-[0_15px_32px_rgba(18,56,82,0.085)]" key={offer.id}>
                  <div className="student-card-heading">
                    <span className="student-company-mark"><BriefcaseBusiness size={19} /></span>
                    <span className="student-available">Offre ouverte</span>
                  </div>
                  <h3>{offer.titre}</h3>
                  <p className="student-company">{offer.entreprise?.nom || "Entreprise"}</p>
                  <p className="student-description">{offer.description}</p>
                  <div className="student-offer-facts">
                    <span>{offer.lieu || "Lieu à préciser"}</span>
                    <span>{offer.duree ? `${offer.duree} mois` : "Durée à préciser"}</span>
                    <span>{offer.places} place(s)</span>
                  </div>
                  {offer.competences && <p className="student-skills">{offer.competences}</p>}
                  <button
                    type="button"
                    className="student-primary mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#168bc9] to-[#0875ad] px-4 text-sm font-bold text-white shadow-[0_7px_16px_rgba(22,139,201,0.16)] transition hover:-translate-y-px hover:from-[#117bb4] hover:to-[#086895] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={offer.deja_postule}
                    onClick={() => setApplicationTarget(offer)}
                  >
                    {offer.deja_postule ? "Candidature envoyée" : "Postuler"}
                  </button>
                </article>
              ))}
              {filteredOffers.length === 0 && <p className="student-empty">Aucune offre disponible pour cette recherche.</p>}
            </section>
          </>
        )}

        {tab === "candidatures" && (
          <section className="student-section">
            <div className="student-section-heading">
              <div>
                <h2>Mes candidatures</h2>
                <p>Suivez l’avancement de chaque demande de stage.</p>
              </div>
            </div>
            <div className="student-application-list">
              {applications.map((application) => (
                <article className="student-application" key={application.id}>
                  <div className="student-application-main">
                    <span className={`student-status status-${application.statut.toLowerCase()}`}>
                      {statusLabels[application.statut] || application.statut}
                    </span>
                    <h3>{application.offre?.titre}</h3>
                    <p>{application.offre?.entreprise?.nom} · {application.offre?.lieu || "Lieu à préciser"}</p>
                    {application.motivation && <details><summary>Ma motivation</summary><p>{application.motivation}</p></details>}
                    {application.statut === "EN_COURS" && (
                      <p className="student-dates">Stage : {formatDate(application.date_debut)} – {formatDate(application.date_fin)}</p>
                    )}
                    {application.statut === "TERMINE" && application.evaluation && (
                      <p className="student-rating"><CheckCircle2 size={16} /> Évaluation enregistrée : {application.evaluation.note}/20</p>
                    )}
                  </div>
                  <small className="student-application-date">Candidature du {formatDate(application.created_at)}</small>
                </article>
              ))}
              {applications.length === 0 && <p className="student-empty">Vous n’avez pas encore postulé. Parcourez les offres disponibles.</p>}
            </div>
          </section>
        )}

        {tab === "profil" && profile && (
          <section className="student-profile-layout">
            <article className="student-card student-profile-card rounded-[17px] border border-[#e1ebf1] bg-white p-5 shadow-[0_9px_26px_rgba(18,56,82,0.045)] sm:p-6">
              <div className="mb-6 flex items-center gap-4 border-b border-[#e6eff4] pb-5">
                <div>
                  <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087fb5]">Mon espace personnel</p>
                  <h2 className="m-0 text-xl font-extrabold text-[#123b55]">{getStudentName(profile)}</h2>
                  <p className="mt-1 text-sm text-[#6e8494]">Complétez vos informations pour présenter un profil à jour.</p>
                </div>
              </div>
              <form className="student-form grid gap-4" onSubmit={saveProfile}>
                <h3 className="mb-[-4px] mt-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#547084]">Identité</h3>
                <div className="student-form-row">
                  <label>Prénom<input name="prenom" defaultValue={profile.etudiant.prenom} required maxLength="255" /></label>
                  <label>Nom<input name="nom" defaultValue={profile.etudiant.nom} required maxLength="255" /></label>
                </div>
                <div className="student-form-row">
                  <label>CNE<input name="cne" defaultValue={profile.etudiant.cne || ""} maxLength="50" /></label>
                  <label>CNI<input name="cni" defaultValue={profile.etudiant.cni || ""} maxLength="50" /></label>
                </div>
                <h3 className="mb-[-4px] mt-2 border-t border-[#e8eff3] pt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-[#547084]">Coordonnées</h3>
                <label>Adresse e-mail<input value={profile.user.email} readOnly /></label>
                <label>Téléphone<input name="telephone" type="tel" defaultValue={profile.etudiant.telephone || ""} maxLength="40" /></label>
                <h3 className="mb-[-4px] mt-2 border-t border-[#e8eff3] pt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-[#547084]">Formation</h3>
                <div className="student-form-row">
                  <label>Filière<input name="filiere" defaultValue={profile.etudiant.filiere || ""} maxLength="255" /></label>
                  <label>Niveau<input name="niveau" defaultValue={profile.etudiant.niveau || ""} maxLength="255" placeholder="Ex. Licence 3" /></label>
                </div>
                <label>Diplômes<textarea name="diplomes" defaultValue={profile.etudiant.diplomes || ""} rows="3" maxLength="5000" placeholder="Indiquez vos diplômes et années d’obtention." /></label>
                <h3 className="mb-[-4px] mt-2 border-t border-[#e8eff3] pt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-[#547084]">Lieu et naissance</h3>
                <div className="student-form-row">
                  <label>Province<input name="province" defaultValue={profile.etudiant.province || ""} maxLength="255" /></label>
                  <label>Ville<input name="ville" defaultValue={profile.etudiant.ville || ""} maxLength="255" /></label>
                </div>
                <div className="student-form-row">
                  <label>Date de naissance<input name="date_naissance" type="date" defaultValue={profile.etudiant.date_naissance?.slice(0, 10) || ""} /></label>
                  <label>Lieu de naissance<input name="lieu_naissance" defaultValue={profile.etudiant.lieu_naissance || ""} maxLength="255" /></label>
                </div>
                <label className="student-cv-input mt-2 rounded-xl border border-dashed border-[#cfe1eb] bg-[#f7fbfd] p-4">
                  CV (PDF, 10 Mo maximum)
                  <input name="cv" type="file" accept="application/pdf,.pdf" />
                </label>
                <div className="student-cv-actions flex flex-wrap items-center gap-3 border-t border-[#e8eff3] pt-4">
                  <button type="submit" className="student-primary mt-0 inline-flex min-h-11 items-center justify-center rounded-[10px] bg-gradient-to-r from-[#168bc9] to-[#0875ad] px-5 text-sm font-bold text-white shadow-[0_7px_16px_rgba(22,139,201,0.16)] transition hover:from-[#117bb4] hover:to-[#086895] disabled:opacity-60" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le profil"}</button>
                  {profile.etudiant.cv_path && (
                    <button type="button" className="student-secondary" onClick={downloadCv}>
                      <Download size={16} /> Télécharger mon CV
                    </button>
                  )}
                </div>
              </form>
            </article>

            <article className="student-card student-experiences rounded-[17px] border border-[#e1ebf1] bg-white p-5 shadow-[0_9px_26px_rgba(18,56,82,0.045)] sm:p-6">
              <div className="student-section-heading mb-5">
                <div>
                  <h2>Historique d’expérience</h2>
                  <p>Vos stages terminés et leurs évaluations.</p>
                </div>
              </div>
              {experiences.map((experience) => (
                <div className="student-experience relative mb-3 flex gap-3 rounded-xl border border-[#e5eef3] bg-[#fbfdfe] p-4 last:mb-0" key={experience.id}>
                  <span className="student-experience-icon grid size-10 shrink-0 place-items-center rounded-xl bg-[#e8f5fb] text-[#087fb5]"><GraduationCap size={19} /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="mb-1 mt-0 text-sm font-extrabold leading-5 text-[#173a52]">{experience.offre?.titre || "Stage"}</h3>
                    <p className="mb-1 mt-0 text-sm font-semibold text-[#087fb5]">{experience.offre?.entreprise?.nom || "Entreprise"}</p>
                    <p className="mb-2 mt-0 text-xs text-[#718697]">{formatDate(experience.date_debut)} – {formatDate(experience.date_fin)}</p>
                    {experience.evaluation && (
                      <>
                        <strong className="student-experience-rating inline-flex rounded-full bg-[#e7f6ee] px-2.5 py-1 text-xs font-extrabold text-[#16764e]">Évaluation : {experience.evaluation.note}/20</strong>
                        {experience.evaluation.commentaire && <p className="student-experience-comment mb-0 mt-3 whitespace-pre-line border-t border-[#e8eff3] pt-3 text-sm leading-6 text-[#5c6e7d]">{experience.evaluation.commentaire}</p>}
                      </>
                    )}
                  </div>
                </div>
              ))}
              {experiences.length === 0 && <p className="student-empty compact">Vos stages terminés apparaîtront ici.</p>}
            </article>
          </section>
        )}

      </main>

      {applicationTarget && (
        <div className="student-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setApplicationTarget(null);
        }}>
          <section className="student-modal relative w-full max-w-[650px] max-h-[90vh] overflow-auto rounded-[22px] border border-[#e1edf3] bg-white p-6 shadow-[0_28px_80px_rgba(15,36,66,0.24)] sm:p-8" role="dialog" aria-modal="true" aria-labelledby="apply-title">
            <button type="button" className="student-modal-close" aria-label="Fermer" onClick={() => setApplicationTarget(null)}><X size={20} /></button>
            <p className="student-eyebrow">NOUVELLE CANDIDATURE</p>
            <h2 id="apply-title">{applicationTarget.titre}</h2>
            <p className="student-company">{applicationTarget.entreprise?.nom}</p>
            <form className="student-form grid gap-4" onSubmit={submitApplication}>
              <div className="student-form-row">
                <label>Prénom<input name="prenom" defaultValue={profile?.etudiant?.prenom || ""} required maxLength="255" /></label>
                <label>Nom<input name="nom" defaultValue={profile?.etudiant?.nom || ""} required maxLength="255" /></label>
              </div>
              <div className="student-form-row">
                <label>Numéro CNE<input name="cne" defaultValue={profile?.etudiant?.cne || ""} required maxLength="50" /></label>
                <label>Numéro CNI<input name="cni" defaultValue={profile?.etudiant?.cni || ""} required maxLength="50" /></label>
              </div>
              <label>Diplômes<textarea name="diplomes" defaultValue={profile?.etudiant?.diplomes || ""} rows="3" maxLength="5000" required placeholder="Diplômes obtenus, spécialité et année." /></label>
              <div className="student-form-row">
                <label>Province<input name="province" defaultValue={profile?.etudiant?.province || ""} required maxLength="255" /></label>
                <label>Ville<input name="ville" defaultValue={profile?.etudiant?.ville || ""} required maxLength="255" /></label>
              </div>
              <div className="student-form-row">
                <label>Date de naissance<input name="date_naissance" type="date" max={new Date().toISOString().slice(0, 10)} defaultValue={profile?.etudiant?.date_naissance?.slice(0, 10) || ""} required /></label>
                <label>Lieu de naissance<input name="lieu_naissance" defaultValue={profile?.etudiant?.lieu_naissance || ""} required maxLength="255" /></label>
              </div>
              <label>Votre motivation<textarea name="motivation" rows="6" minLength="20" maxLength="3000" required placeholder="Présentez votre motivation et votre intérêt pour ce stage (20 caractères minimum)." /></label>
              <label className="student-cv-input">
                CV pour cette candidature (PDF, 10 Mo maximum, facultatif)
                <input name="cv" type="file" accept="application/pdf,.pdf" />
                <small>Le CV sera conservé avec cette candidature. Sans fichier, le CV de votre profil reste disponible.</small>
              </label>
              <button type="submit" className="student-primary inline-flex min-h-11 items-center justify-center rounded-[10px] bg-gradient-to-r from-[#168bc9] to-[#0875ad] px-4 text-sm font-bold text-white shadow-[0_7px_16px_rgba(22,139,201,0.16)] transition hover:from-[#117bb4] hover:to-[#086895] disabled:cursor-not-allowed disabled:opacity-60" disabled={busy}>{busy ? "Envoi…" : "Envoyer ma candidature"}</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
