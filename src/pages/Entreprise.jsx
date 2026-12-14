import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Check,
  Download,
  FilePlus2,
  Mail,
  Pencil,
  UsersRound,
  X,
} from "../components/icons.jsx";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/auth.js";
import {
  closeOffer,
  createOffer,
  downloadCv,
  downloadConvention,
  finishInternship,
  getApplications,
  getOffers,
  getTrainees,
  updateApplication,
  updateOffer,
} from "../services/entreprise.js";
import "../styles/entreprise.css";

const tabs = [
  { id: "offres", label: "Mes offres", icon: BriefcaseBusiness },
  { id: "candidatures", label: "Candidatures", icon: FilePlus2 },
  { id: "stagiaires", label: "Stagiaires présents", icon: UsersRound },
];

const applicationFilters = [
  { id: "non-traitee", label: "Non traitées" },
  { id: "acceptee", label: "Acceptées" },
  { id: "refusee", label: "Refusées" },
];

const emptyOffer = {
  titre: "",
  description: "",
  places: 1,
  duree: "",
  lieu: "",
  competences: "",
  date_debut: "",
  date_fin: "",
};

function displayDate(date) {
  return date ? new Date(`${date}T00:00:00`).toLocaleDateString("fr-FR") : "À définir";
}

function studentName(application) {
  const student = application.etudiant;
  return `${student?.prenom || ""} ${student?.nom || ""}`.trim()
    || student?.user?.name
    || "Étudiant";
}

function getApplicationFilter(status) {
  if (status === "EN_ATTENTE") return "non-traitee";
  if (status === "REFUSEE") return "refusee";
  if (["ACCEPTEE", "EN_COURS", "TERMINE"].includes(status)) return "acceptee";
  return null;
}

function gmailComposeUrl(application) {
  const email = application.etudiant.user.email;
  const subject = `Votre candidature acceptée - ${application.offre.titre}`;
  const body = `Bonjour ${studentName(application)},\n\nNous avons le plaisir de vous informer que votre candidature pour l’offre « ${application.offre.titre} » a été acceptée. Nous vous contacterons prochainement pour la suite des démarches.\n\nCordialement,\n${application.offre.entreprise?.nom || "L’entreprise"}`;

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function fetchCompanyData() {
  return Promise.all([getOffers(), getApplications(), getTrainees()])
    .then(([offers, applications, trainees]) => ({ offers, applications, trainees }));
}

export default function Entreprise() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("offres");
  const [applicationFilter, setApplicationFilter] = useState("non-traitee");
  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [trainees, setTrainees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [offerDialog, setOfferDialog] = useState(null);
  const [finishTarget, setFinishTarget] = useState(null);
  const [finishNote, setFinishNote] = useState("");
  const [busy, setBusy] = useState(false);
  const visibleApplications = applications.filter(
    (application) => getApplicationFilter(application.statut) === applicationFilter
  );

  const refresh = useCallback(async () => {
    try {
      const data = await fetchCompanyData();
      setOffers(data.offers);
      setApplications(data.applications);
      setTrainees(data.trainees);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        navigate("/login", { replace: true });
        return;
      }
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;

    fetchCompanyData()
      .then((data) => {
        if (!active) return;
        setOffers(data.offers);
        setApplications(data.applications);
        setTrainees(data.trainees);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401 || error.status === 403) {
          navigate("/login", { replace: true });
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

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitOffer(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const data = Object.fromEntries(form.entries());
      data.places = Number(data.places);
      data.duree = data.duree ? Number(data.duree) : null;
      data.date_debut ||= null;
      data.date_fin ||= null;
      if (offerDialog.id) {
        await updateOffer(offerDialog.id, data);
        setSuccess("Offre mise à jour.");
      } else {
        await createOffer(data);
        setSuccess("Offre publiée.");
      }
      setOfferDialog(null);
      await refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCloseOffer(offer) {
    if (!window.confirm(`Clôturer l’offre « ${offer.titre} » ?`)) return;
    setMessage("");
    try {
      await closeOffer(offer.id);
      setSuccess("Offre clôturée.");
      await refresh();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleApplication(id, status) {
    setMessage("");
    try {
      await updateApplication(id, status);
      setSuccess(status === "ACCEPTEE"
        ? "Candidature acceptée et stage confirmé automatiquement."
        : "Candidature refusée. Son nouveau statut est visible dans son espace étudiant.");
      await refresh();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleCv(application) {
    try {
      const blob = await downloadCv(application.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `CV-${studentName(application).replace(/\s+/g, "-")}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleConvention(application) {
    try {
      const blob = await downloadConvention(application.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "convention-etablissement.pdf";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitFinish(event) {
    event.preventDefault();
    if (!finishTarget) return;
    setBusy(true);
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      await finishInternship(finishTarget.id, {
        note: Number(form.get("note")),
        commentaire: form.get("commentaire") || null,
      });
      setFinishTarget(null);
      setFinishNote("");
      setSuccess("Stage clôturé et évaluation enregistrée.");
      await refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function openFinish(trainee) {
    setFinishNote("");
    setFinishTarget(trainee);
  }

  function closeFinish() {
    setFinishTarget(null);
    setFinishNote("");
  }

  return (
    <div className="company-shell">
      <header className="company-header">
        <a className="brand inline-flex items-center whitespace-nowrap text-[22px] font-extrabold leading-none tracking-[-1.2px] text-[#123b55]" href="/home" aria-label="StageFlow, espace entreprise">
          <span>Stage<strong className="text-[#168bc9]">Flow</strong></span>
        </a>
        <div>
          <span className="company-header-label">Espace entreprise</span>
          <button type="button" className="company-logout inline-flex min-h-10 items-center justify-center rounded-[10px] border border-[#dce8ef] bg-white px-4 text-sm font-bold text-[#35576d] transition hover:border-[#b9dced] hover:bg-[#f5fbff] hover:text-[#087fb5] sm:px-5" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="company-main">
        <div className="company-heading">
          <div>
            <p className="company-eyebrow">GESTION DES STAGES</p>
            <h1>Votre espace entreprise</h1>
            <p>Publiez vos offres et accompagnez vos futurs stagiaires.</p>
          </div>
          {activeTab === "offres" && (
            <button type="button" className="company-primary" onClick={() => setOfferDialog({ ...emptyOffer })}>
              <FilePlus2 size={18} /> Créer une offre
            </button>
          )}
        </div>

        <nav className="company-tabs" aria-label="Espace entreprise">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={activeTab === id ? "company-tab active" : "company-tab"}
              onClick={() => { setActiveTab(id); setSuccess(""); }}
            >
              <Icon size={18} /> {label}
              <span>{id === "offres" ? offers.length : id === "candidatures" ? applications.length : trainees.length}</span>
            </button>
          ))}
        </nav>

        {message && <p className="company-alert" role="alert">{message}</p>}
        {success && <p className="company-success" role="status">{success}</p>}

        {loading ? (
          <div className="company-empty">Chargement de votre espace…</div>
        ) : activeTab === "offres" ? (
          <section className="company-grid">
            {offers.map((offer) => (
              <article className="company-card" key={offer.id}>
                <div className="company-card-top">
                  <span className={offer.statut === "OUVERTE" ? "company-status open" : "company-status"}>{offer.statut === "OUVERTE" ? "Ouverte" : "Clôturée"}</span>
                  <span className="company-muted">{offer.candidatures_count || 0} candidature(s)</span>
                </div>
                <h2>{offer.titre}</h2>
                <p className="company-description">{offer.description}</p>
                <dl className="company-details">
                  <div><dt>Places</dt><dd>{offer.places}</dd></div>
                  <div><dt>Durée</dt><dd>{offer.duree ? `${offer.duree} mois` : "À définir"}</dd></div>
                  <div><dt>Lieu</dt><dd>{offer.lieu || "À définir"}</dd></div>
                </dl>
                <div className="company-card-actions">
                  <button type="button" className="company-secondary" onClick={() => setOfferDialog({ ...offer })}>
                    <Pencil size={16} /> Modifier
                  </button>
                  {offer.statut === "OUVERTE" && (
                    <button type="button" className="company-danger" onClick={() => handleCloseOffer(offer)}>Clôturer</button>
                  )}
                </div>
              </article>
            ))}
            {offers.length === 0 && <div className="company-empty">Aucune offre pour le moment. Créez votre première offre.</div>}
          </section>
        ) : activeTab === "candidatures" ? (
          <>
            <div className="company-application-filters" role="group" aria-label="Filtrer les candidatures">
              {applicationFilters.map(({ id, label }) => {
                const count = applications.filter(
                  (application) => getApplicationFilter(application.statut) === id
                ).length;

                return (
                  <button
                    type="button"
                    key={id}
                    className={applicationFilter === id ? "company-application-filter active" : "company-application-filter"}
                    aria-pressed={applicationFilter === id}
                    onClick={() => setApplicationFilter(id)}
                  >
                    {label}<span>{count}</span>
                  </button>
                );
              })}
            </div>
            <section className="company-grid">
            {visibleApplications.map((application) => (
              <article className="company-card" key={application.id}>
                <div className="company-card-top">
                  <span className={`company-status ${application.statut === "ACCEPTEE" ? "open" : ""}`}>{application.statut.replace("_", " ")}</span>
                  <span className="company-muted">{application.offre.titre}</span>
                </div>
                <h2>{studentName(application)}</h2>
                <p className="company-description">{application.etudiant?.filiere || application.etudiant?.user?.program || "Filière non renseignée"}{application.etudiant?.niveau ? ` · ${application.etudiant.niveau}` : ""}</p>
                <p className="company-student-contact">{application.etudiant?.user?.email || "E-mail non renseigné"}{application.etudiant?.telephone ? ` · ${application.etudiant.telephone}` : ""}</p>
                <dl className="company-student-details">
                  <div><dt>CNE / CNI</dt><dd>{application.etudiant?.cne || "—"} / {application.etudiant?.cni || "—"}</dd></div>
                  <div><dt>Province / ville</dt><dd>{application.etudiant?.province || "—"} · {application.etudiant?.ville || "—"}</dd></div>
                  <div><dt>Naissance</dt><dd>{application.etudiant?.lieu_naissance || "—"} · {application.etudiant?.date_naissance ? new Date(`${application.etudiant.date_naissance}T00:00:00`).toLocaleDateString("fr-FR") : "—"}</dd></div>
                  <div><dt>Diplômes</dt><dd>{application.etudiant?.diplomes || "—"}</dd></div>
                </dl>
                <div className="company-card-actions">
                  {(application.cv_path || application.etudiant?.cv_path) && (
                    <button type="button" className="company-secondary" onClick={() => handleCv(application)}>
                      <Download size={16} /> Télécharger le CV
                    </button>
                  )}
                  {application.statut === "EN_ATTENTE" && (
                    <>
                      <button type="button" className="company-primary" onClick={() => handleApplication(application.id, "ACCEPTEE")}>
                        <Check size={16} /> Accepter
                      </button>
                      <button type="button" className="company-danger" onClick={() => handleApplication(application.id, "REFUSEE")}>Refuser</button>
                    </>
                  )}
                  {application.statut === "ACCEPTEE" && (
                    <>
                      <button type="button" className="company-secondary" onClick={() => handleConvention(application)}>
                        <Download size={16} /> Télécharger la convention
                      </button>
                      {application.etudiant?.user?.email ? (
                        <a className="company-secondary" href={gmailComposeUrl(application)} target="_blank" rel="noopener noreferrer">
                          <Mail size={16} /> Informer l’étudiant
                        </a>
                      ) : <span className="company-muted">E-mail étudiant non renseigné</span>}
                    </>
                  )}
                  {["EN_COURS", "TERMINE"].includes(application.statut) && (
                    <button type="button" className="company-secondary" onClick={() => handleConvention(application)}>
                      <Download size={16} /> Télécharger la convention
                    </button>
                  )}
                </div>
              </article>
            ))}
            {visibleApplications.length === 0 && (
              <div className="company-empty">
                {applications.length === 0
                  ? "Aucune candidature reçue."
                  : `Aucune candidature ${applicationFilter === "non-traitee" ? "non traitée" : applicationFilter === "acceptee" ? "acceptée" : "refusée"}.`}
              </div>
            )}
            </section>
          </>
        ) : (
          <section className="company-grid">
            {trainees.map((trainee) => (
              <article className="company-card" key={trainee.id}>
                <div className="company-card-top"><span className="company-status open">Stage en cours</span></div>
                <h2>{studentName(trainee)}</h2>
                <p className="company-description">{trainee.offre.titre}</p>
                <p className="company-student-contact">
                  {displayDate(trainee.date_debut)} – {displayDate(trainee.date_fin)}
                </p>
                <button type="button" className="company-primary" onClick={() => openFinish(trainee)}>
                  Fin de stage
                </button>
              </article>
            ))}
            {trainees.length === 0 && <div className="company-empty">Aucun stagiaire en cours.</div>}
          </section>
        )}
      </main>

      {offerDialog && (
        <div className="company-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOfferDialog(null);
        }}>
          <section className="company-modal" role="dialog" aria-modal="true" aria-labelledby="offer-dialog-title">
            <button type="button" className="company-modal-close" aria-label="Fermer" onClick={() => setOfferDialog(null)}><X size={20} /></button>
            <h2 id="offer-dialog-title">{offerDialog.id ? "Modifier l’offre" : "Créer une offre"}</h2>
            <form className="company-form" onSubmit={submitOffer}>
              <label>Titre<input name="titre" defaultValue={offerDialog.titre} required maxLength="255" /></label>
              <label>Description<textarea name="description" defaultValue={offerDialog.description} required rows="4" /></label>
              <div className="company-form-row">
                <label>Nombre de places<input name="places" type="number" min="1" defaultValue={offerDialog.places || 1} required /></label>
                <label>Durée (mois)<input name="duree" type="number" min="1" defaultValue={offerDialog.duree || ""} /></label>
              </div>
              <label>Lieu<input name="lieu" defaultValue={offerDialog.lieu || ""} /></label>
              <label>Compétences<textarea name="competences" defaultValue={offerDialog.competences || ""} rows="2" /></label>
              <div className="company-form-row">
                <label>Date de début<input name="date_debut" type="date" defaultValue={offerDialog.date_debut?.slice(0, 10) || ""} /></label>
                <label>Date de fin<input name="date_fin" type="date" defaultValue={offerDialog.date_fin?.slice(0, 10) || ""} /></label>
              </div>
              <button type="submit" className="company-primary" disabled={busy}>{busy ? "Enregistrement…" : offerDialog.id ? "Enregistrer" : "Publier l’offre"}</button>
            </form>
          </section>
        </div>
      )}

      {finishTarget && (
        <div className="company-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeFinish();
        }}>
          <section className="company-modal" role="dialog" aria-modal="true" aria-labelledby="finish-dialog-title">
            <button type="button" className="company-modal-close" aria-label="Fermer" onClick={closeFinish}><X size={20} /></button>
            <p className="company-eyebrow">CLÔTURE DU STAGE</p>
            <h2 id="finish-dialog-title">{studentName(finishTarget)}</h2>
            <p className="company-description">{finishTarget.offre.titre}</p>
            <form className="company-form" onSubmit={submitFinish}>
              <label>Note sur 20<input name="note" type="number" min="0" max="20" value={finishNote} onChange={(event) => setFinishNote(event.target.value)} required /></label>
              <label>Commentaire<textarea name="commentaire" rows="4" maxLength="5000" placeholder="Commentaire sur l’expérience…" /></label>
              <button type="submit" className="company-primary" disabled={busy || finishNote === "" || Number(finishNote) < 0 || Number(finishNote) > 20}>
                {busy ? "Validation…" : "Valider la fin du stage"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
