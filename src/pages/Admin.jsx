import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  FileCheck2,
  GraduationCap,
  ArrowUpRight,
  LogOut,
  FileText,
  Search,
  Shield,
  UsersRound,
  X,
} from "../components/icons.jsx";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/auth.js";
import {
  confirmConvention,
  deleteUser,
  getAdminOffers,
  getAdminStudents,
  getAdminUsers,
  getConventions,
  getConventionDocument,
  retryConventionEmail,
  toggleOfferVisibility,
  updateUser,
  updateUserStatus,
  uploadConvention,
} from "../services/admin.js";

const dashboards = [
  { id: "etudiants", label: "Étudiants", icon: GraduationCap },
  { id: "offres", label: "Offres", icon: FileCheck2 },
  { id: "utilisateurs", label: "Utilisateurs", icon: UsersRound },
  { id: "conventions", label: "Conventions", icon: Shield },
];

const statusLabels = {
  EN_ATTENTE: "En attente",
  ACCEPTEE: "Acceptée",
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  REFUSEE: "Refusée",
};

function personName(student) {
  return `${student.prenom || ""} ${student.nom || ""}`.trim()
    || student.user?.name
    || "Étudiant";
}

function dateLabel(date) {
  return date ? new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("fr-FR") : "—";
}

function activateRowWithKeyboard(event, onActivate) {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  onActivate();
}

export default function Admin() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("etudiants");
  const [students, setStudents] = useState([]);
  const [offers, setOffers] = useState([]);
  const [users, setUsers] = useState([]);
  const [conventions, setConventions] = useState([]);
  const [conventionDocument, setConventionDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [studentFilter, setStudentFilter] = useState("tous");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [studentData, offerData, userData, conventionData, documentData] = await Promise.all([
        getAdminStudents(),
        getAdminOffers(),
        getAdminUsers(),
        getConventions(),
        getConventionDocument(),
      ]);
      setStudents(studentData);
      setOffers(offerData);
      setUsers(userData);
      setConventions(conventionData);
      setConventionDocument(documentData);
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
    Promise.all([getAdminStudents(), getAdminOffers(), getAdminUsers(), getConventions(), getConventionDocument()])
      .then(([studentData, offerData, userData, conventionData, documentData]) => {
        if (!active) return;
        setStudents(studentData);
        setOffers(offerData);
        setUsers(userData);
        setConventions(conventionData);
        setConventionDocument(documentData);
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

  async function runAction(action, successMessage) {
    setMessage("");
    setSuccess("");
    setBusy(true);
    try {
      const result = await action();
      setSuccess(typeof successMessage === "function" ? successMessage(result) : successMessage);
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return students.filter((student) => {
      const active = student.candidatures?.some((application) => application.statut === "EN_COURS");
      const completed = student.candidatures?.some((application) => application.statut === "TERMINE");
      if (studentFilter === "sans_stage" && (active || completed)) return false;
      if (studentFilter === "en_cours" && !active) return false;
      if (studentFilter === "termine" && !completed) return false;
      if (!query) return true;

      const searchable = [
        personName(student),
        student.user?.email,
        student.telephone,
        student.filiere,
        student.niveau,
        student.cne,
        student.cni,
        student.diplomes,
        student.province,
        student.ville,
        student.lieu_naissance,
        student.user?.student_id,
      ].join(" ").toLocaleLowerCase("fr");
      return searchable.includes(query);
    });
  }, [students, search, studentFilter]);

  const filteredOffers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return offers.filter((offer) =>
      `${offer.titre} ${offer.entreprise?.nom || ""} ${offer.statut}`
        .toLocaleLowerCase("fr")
        .includes(query)
    );
  }, [offers, search]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return users.filter((user) =>
      `${user.name} ${user.email} ${user.role} ${user.student_id || ""} ${user.company_name || ""}`
        .toLocaleLowerCase("fr")
        .includes(query)
    );
  }, [users, search]);

  const filteredConventions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return conventions.filter((application) =>
      `${personName(application.etudiant || {})} ${application.etudiant?.user?.email || ""} ${application.offre?.titre || ""} ${application.offre?.entreprise?.nom || ""}`
        .toLocaleLowerCase("fr")
        .includes(query)
    );
  }, [conventions, search]);

  async function saveUser(event) {
    event.preventDefault();
    if (!editingUser) return;
    const formData = new FormData(event.currentTarget);
    const data = { email: formData.get("email") };
    const password = formData.get("password");
    const passwordConfirmation = formData.get("password_confirmation");
    if (password) {
      data.password = password;
      data.password_confirmation = passwordConfirmation;
    }
    await runAction(
      async () => {
        await updateUser(editingUser.id, data);
        setEditingUser(null);
      },
      "Identifiants mis à jour."
    );
  }

  async function submitConventionFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    await runAction(
      () => uploadConvention(file),
      "Convention officielle partagée mise à jour."
    );
    event.target.value = "";
  }

  function selectDashboard(id) {
    setTab(id);
    setSearch("");
    setMessage("");
  }

  const activeDashboard = dashboards.find((dashboard) => dashboard.id === tab);

  return (
    <div className="min-h-screen bg-[#f7fbff] text-[#173a52] lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-[#dce7ed] bg-[#123b55] text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <a href="/home" className="flex h-[76px] items-center gap-3 border-b border-white/15 px-6">
          <span className="grid size-10 place-items-center rounded-xl bg-[#087fb5] text-white shadow-sm">
            <ArrowUpRight size={20} />
          </span>
          <span className="text-xl font-extrabold tracking-[-0.06em] text-white">
            Stage<span className="text-[#168bc9]">Flow</span>
          </span>
        </a>

        <div className="px-4 pt-8">
          <p className="px-3 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/80">Menu principal</p>
          <nav className="mt-4 space-y-1.5" aria-label="Navigation administrateur">
            {dashboards.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  type="button"
                  key={id}
                  aria-pressed={active}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${
                    active
                      ? "bg-[#087fb5] text-white shadow-md"
                      : "text-white/80 hover:bg-[#0f739f] hover:text-white"
                  }`}
                  onClick={() => selectDashboard(id)}
                >
                  <Icon size={19} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-[#dce7ed] bg-[#f7fbff]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#536b7d]">Administration</p>
            <p className="mt-1 text-sm font-extrabold text-[#173a52]">{activeDashboard?.label}</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-bold text-[#173a52] transition hover:bg-[#f7fbff] hover:text-[#087fb5]"
            onClick={handleLogout}
          >
            <LogOut size={17} /> <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </header>

        <nav className="flex gap-2 overflow-x-auto bg-[#123b55] px-3 py-3 lg:hidden" aria-label="Navigation administrateur">
          {dashboards.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                type="button"
                key={id}
                aria-pressed={active}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${
                  active ? "bg-[#087fb5] text-white" : "text-white/80 hover:bg-[#0f739f] hover:text-white"
                }`}
                onClick={() => selectDashboard(id)}
              >
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </nav>

        <main className="mx-auto my-5 max-w-[1450px] rounded-2xl bg-white px-4 py-7 shadow-[0_20px_55px_rgba(18,56,82,0.08)] sm:my-7 sm:px-7 sm:py-9 lg:my-8 lg:px-9">
          <div className="mb-7">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#087fb5]">Supervision StageFlow</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.055em] text-[#173a52]">Gestion des {activeDashboard?.label.toLocaleLowerCase("fr")}</h1>
            <p className="mt-2 text-sm text-[#536b7d]">Consultez et gérez les données de la plateforme.</p>
          </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          {(tab !== "conventions" || conventions.length > 0) && (
            <label className="group flex h-12 w-full max-w-[420px] items-center gap-2.5 rounded-lg border border-[#dce7ed] bg-white px-3 shadow-sm transition focus-within:border-[#087fb5] focus-within:ring-4 focus-within:ring-[#087fb5]/10">
              <Search size={16} className="text-[#087fb5] transition-colors" />
              <input className="min-w-0 flex-1 bg-transparent text-[13px] text-[#173a52] outline-none placeholder:text-[#8498a8]" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher…" aria-label="Rechercher" />
            </label>
          )}
          {tab === "etudiants" && (
            <label className="flex items-center gap-2 text-xs font-semibold text-[#173a52]">
              <span>Filtrer les étudiants</span>
              <select className="h-10 min-w-[150px] cursor-pointer rounded-xl border border-[#dce7ed] bg-[#f7fbff] px-3 text-[13px] font-medium text-[#173a52] shadow-sm outline-none transition hover:border-[#168bc9] focus:border-[#087fb5] focus:ring-4 focus:ring-[#087fb5]/10" value={studentFilter} onChange={(event) => setStudentFilter(event.target.value)}>
                <option value="tous">Tous</option>
                <option value="sans_stage">Sans stage</option>
                <option value="en_cours">Stage en cours</option>
                <option value="termine">Stage terminé</option>
              </select>
            </label>
          )}
        </div>

        {message && <p className="mb-4 rounded-lg border-l-4 border-[#087fb5] bg-[#168bc9]/10 px-4 py-3 text-sm font-semibold text-[#123b55]" role="alert">{message}</p>}
        {success && <p className="mb-4 rounded-lg border-l-4 border-[#168bc9] bg-[#168bc9]/10 px-4 py-3 text-sm font-semibold text-[#123b55]" role="status">{success}</p>}

        {tab === "etudiants" && (
          <div className="overflow-x-auto rounded-2xl border border-[#e2edf4] bg-white shadow-[0_12px_32px_rgba(18,56,82,0.08)]">
            <table className="w-full border-collapse text-left">
              <thead><tr><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Étudiant</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Contact</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Filière / niveau</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Expériences</th></tr></thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="cursor-pointer transition-colors hover:bg-[#168bc9]/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087fb5]"
                    tabIndex={0}
                    aria-haspopup="dialog"
                    aria-label={`Afficher les détails de ${personName(student)}`}
                    onClick={() => setSelectedStudent(student)}
                    onKeyDown={(event) => activateRowWithKeyboard(event, () => setSelectedStudent(student))}
                  >
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-semibold text-[#173a52]"><strong className="block text-sm font-extrabold text-[#173a52]">{personName(student)}</strong><small className="mt-1 block text-xs font-semibold text-[#173a52]">{student.user?.student_id || "Code non renseigné"}</small></td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-semibold text-[#173a52]">{student.user?.email}<small className="mt-1 block text-xs font-semibold text-[#173a52]">{student.telephone || "Téléphone non renseigné"}</small></td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-semibold text-[#173a52]">{student.filiere || "—"}<small className="mt-1 block text-xs font-semibold text-[#173a52]">{student.niveau || "—"}</small></td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-semibold text-[#173a52]">{student.candidatures?.filter((item) => item.statut === "TERMINE").length || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredStudents.length === 0 && <p className="p-8 text-center text-sm text-[#173a52]">Aucun étudiant trouvé.</p>}
          </div>
        )}

        {tab === "offres" && (
          <div className="overflow-x-auto rounded-2xl border border-[#e2edf4] bg-white shadow-[0_12px_32px_rgba(18,56,82,0.08)]">
            <table className="w-full border-collapse text-left">
              <thead><tr><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Offre</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Entreprise</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Statut</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Candidatures</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Visibilité</th></tr></thead>
              <tbody>
                {filteredOffers.map((offer) => (
                  <tr
                    key={offer.id}
                    className="cursor-pointer transition-colors hover:bg-[#168bc9]/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087fb5]"
                    tabIndex={0}
                    aria-haspopup="dialog"
                    aria-label={`Afficher les détails de l’offre ${offer.titre}`}
                    onClick={() => setSelectedOffer(offer)}
                    onKeyDown={(event) => activateRowWithKeyboard(event, () => setSelectedOffer(offer))}
                  >
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-semibold text-[#173a52]"><strong className="block text-sm font-extrabold text-[#173a52]">{offer.titre}</strong><small className="mt-1 block text-xs font-semibold text-[#173a52]">{offer.lieu || "Lieu non précisé"} · {offer.places} place(s)</small></td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-semibold text-[#173a52]">{offer.entreprise?.nom || "—"}<small className="mt-1 block text-xs font-semibold text-[#173a52]">{offer.entreprise?.user?.email}</small></td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-bold text-[#173a52]"><span className="inline-flex rounded-full bg-[#168bc9]/10 px-2.5 py-1 text-[11px] font-bold text-[#123b55]">{offer.statut}</span></td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-bold text-[#173a52]">{offer.candidatures_count || 0}</td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-bold text-[#173a52]"><span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${offer.visible ? "bg-[#168bc9]/10 text-[#087fb5]" : "bg-white text-[#123b55]"}`}>{offer.visible ? "Visible" : "Masquée"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredOffers.length === 0 && <p className="p-8 text-center text-sm text-[#173a52]">Aucune offre trouvée.</p>}
          </div>
        )}

        {tab === "utilisateurs" && (
          <div className="overflow-x-auto rounded-2xl border border-[#e2edf4] bg-white shadow-[0_12px_32px_rgba(18,56,82,0.08)]">
            <table className="w-full border-collapse text-left">
              <thead><tr><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Compte</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Rôle</th><th className="bg-[#123b55] px-4 py-3.5 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-white">Statut</th></tr></thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="cursor-pointer transition-colors hover:bg-[#168bc9]/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087fb5]"
                    tabIndex={0}
                    aria-haspopup="dialog"
                    aria-label={`Afficher les détails du compte ${user.name}`}
                    onClick={() => setSelectedUser(user)}
                    onKeyDown={(event) => activateRowWithKeyboard(event, () => setSelectedUser(user))}
                  >
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-semibold text-[#173a52]"><strong className="block text-sm font-extrabold text-[#173a52]">{user.name}</strong><small className="mt-1 block text-xs font-semibold text-[#173a52]">{user.email}</small></td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-bold text-[#173a52]">{user.role}</td>
                    <td className="border-t border-[#e2edf4] px-4 py-3.5 align-middle text-[13px] font-bold text-[#173a52]"><span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${user.deleted_at ? "bg-[#168bc9]/10 text-[#087fb5]" : user.statut === "actif" ? "bg-[#168bc9]/10 text-[#087fb5]" : "bg-white text-[#123b55]"}`}>{user.deleted_at ? "Supprimé" : user.statut}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && <p className="p-8 text-center text-sm text-[#173a52]">Aucun utilisateur trouvé.</p>}
          </div>
        )}

        {tab === "conventions" && (
          <>
            <article className="flex flex-col items-start justify-between gap-5 rounded-xl border border-[#dce7ed] bg-white p-5 shadow-[0_5px_18px_rgba(18,56,82,0.08)] sm:p-[23px] md:flex-row md:items-center">
              <div className="min-w-0">
                <h2 className="mb-1 mt-2.5 text-[19px] font-bold text-[#173a52]">Convention officielle de l’établissement</h2>
                <p className="mb-1.5 text-sm text-[#173a52]/80">Un seul document est partagé avec toutes les entreprises. Remplacez-le si le document ou le cachet change.</p>
                <small className="mt-1 block text-xs text-[#536b7d]">
                  {conventionDocument?.available
                    ? `Document disponible${conventionDocument.updated_at ? ` · mis à jour le ${dateLabel(conventionDocument.updated_at)}` : ""}`
                    : "Aucun document officiel déposé"}
                </small>
              </div>
              <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
                <label className="relative inline-flex min-h-9 items-center justify-center gap-2 overflow-hidden rounded-lg border border-[#dce7ed] bg-[#f7fbff] px-3 py-2 text-[13px] font-semibold text-[#123b55] transition-colors hover:bg-[#168bc9] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#087fb5] has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55">
                  {conventionDocument?.available ? "Remplacer le PDF" : "Déposer le PDF"}
                  <input className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed" type="file" accept="application/pdf,.pdf" disabled={busy} onChange={submitConventionFile} />
                </label>
              </div>
            </article>
            <div className="mt-3.5 grid gap-3.5">
              {filteredConventions.map((application) => (
                <article className="flex flex-col items-start justify-between gap-5 rounded-xl border border-[#dce7ed] bg-white p-5 shadow-[0_5px_18px_rgba(18,56,82,0.08)] sm:p-[23px] md:flex-row md:items-center" key={application.id}>
                  <div className="min-w-0">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${application.statut === "EN_COURS" ? "bg-[#168bc9]/10 text-[#087fb5]" : "bg-[#f7fbff] text-[#123b55]"}`}>{statusLabels[application.statut] || application.statut}</span>
                    <h2 className="mb-1 mt-2.5 text-[19px] font-bold text-[#173a52]">{personName(application.etudiant || {})}</h2>
                    <p className="mb-1.5 text-sm text-[#173a52]/80">{application.offre?.titre} · {application.offre?.entreprise?.nom}</p>
                    <small className="mt-1 block text-xs text-[#536b7d]">{application.etudiant?.user?.email}</small>
                    {application.statut === "EN_COURS" && (
                      <small className={`mt-1 block text-xs ${application.convention_email_statut === "ECHEC" ? "font-bold text-[#123b55]" : "text-[#536b7d]"}`}>
                        Envoi e-mail : {application.convention_email_statut || "non renseigné"}
                      </small>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
                    {application.statut === "ACCEPTEE" ? (
                      <button type="button" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#087fb5] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0f739f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5] disabled:cursor-not-allowed disabled:opacity-55" disabled={busy || !conventionDocument?.available} onClick={() => runAction(
                        () => confirmConvention(application.id),
                        (result) => result.message
                      )}>Confirmer</button>
                    ) : application.convention_email_statut === "ECHEC" ? (
                      <button type="button" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#087fb5] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0f739f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5] disabled:cursor-not-allowed disabled:opacity-55" disabled={busy} onClick={() => runAction(() => retryConventionEmail(application.id), "E-mail remis en file d’attente.")}>Relancer l’e-mail</button>
                    ) : (
                      <span className="text-[13px] text-[#536b7d]">Stage confirmé</span>
                    )}
                  </div>
                </article>
              ))}
              {filteredConventions.length === 0 && <p className="p-8 text-center text-sm text-[#173a52]">Aucune convention à traiter.</p>}
            </div>
          </>
        )}
        </main>
      </div>

      {selectedStudent && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[rgba(15,36,66,0.55)] p-4 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedStudent(null);
        }}>
          <section className="relative max-h-[90vh] w-full max-w-[700px] overflow-auto rounded-3xl border border-[#e2edf4] bg-white p-5 shadow-[0_28px_90px_rgba(15,36,66,0.24)] sm:p-8" role="dialog" aria-modal="true" aria-labelledby="student-detail-title">
            <button type="button" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[#f7fbff] text-[#173a52] transition-colors hover:bg-[#168bc9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" aria-label="Fermer" onClick={() => setSelectedStudent(null)}><X size={20} /></button>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087fb5]">PROFIL ÉTUDIANT</p>
            <h2 className="mb-5 text-2xl font-bold text-[#173a52]" id="student-detail-title">{personName(selectedStudent)}</h2>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-[#718697]">Coordonnées et formation</h3>
            <div className="mb-6 grid grid-cols-1 gap-3 [&>p]:rounded-xl [&>p]:border [&>p]:border-[#e2edf4] [&>p]:bg-[#f7fbff] [&>p]:p-3 sm:grid-cols-2">
              <p className="grid gap-1 break-words rounded-xl border border-[#e2edf4] bg-[#f7fbff] p-3 text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">E-mail</strong>{selectedStudent.user?.email || "—"}</p>
              <p className="grid gap-1 break-words rounded-xl border border-[#e2edf4] bg-[#f7fbff] p-3 text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Téléphone</strong>{selectedStudent.telephone || "—"}</p>
              <p className="grid gap-1 break-words rounded-xl border border-[#e2edf4] bg-[#f7fbff] p-3 text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Filière</strong>{selectedStudent.filiere || "—"}</p>
              <p className="grid gap-1 break-words rounded-xl border border-[#e2edf4] bg-[#f7fbff] p-3 text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Niveau</strong>{selectedStudent.niveau || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Code étudiant</strong>{selectedStudent.user?.student_id || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">CNE</strong>{selectedStudent.cne || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">CNI</strong>{selectedStudent.cni || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Diplômes</strong>{selectedStudent.diplomes || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Province</strong>{selectedStudent.province || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Ville</strong>{selectedStudent.ville || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Date de naissance</strong>{dateLabel(selectedStudent.date_naissance)}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Lieu de naissance</strong>{selectedStudent.lieu_naissance || "—"}</p>
            </div>
            <h3 className="mb-3 mt-7 text-[17px] font-bold text-[#173a52]">Historique d’expérience</h3>
            {selectedStudent.candidatures?.filter((item) => item.statut === "TERMINE").length ? (
              selectedStudent.candidatures.filter((item) => item.statut === "TERMINE").map((experience) => (
                <article className="grid gap-1.5 border-t border-[#e2edf4] py-3.5 text-[13px] text-[#173a52]/80" key={experience.id}>
                  <strong className="text-[15px] font-bold text-[#173a52]">{experience.offre?.titre}</strong>
                  <span>{experience.offre?.entreprise?.nom} · {dateLabel(experience.date_debut)} – {dateLabel(experience.date_fin)}</span>
                  <span>Note : {experience.evaluation?.note ?? "—"}/20</span>
                  {experience.evaluation?.commentaire && <p className="m-0 whitespace-pre-line">{experience.evaluation.commentaire}</p>}
                </article>
              ))
            ) : <p className="py-3 text-left text-sm text-[#173a52]">Aucun stage terminé à ce jour.</p>}
            <div className="sticky bottom-[-25px] -mx-5 -mb-5 mt-5 flex flex-wrap justify-end gap-2 border-t border-[#e2edf4] bg-white px-5 pb-[17px] pt-3.5 sm:bottom-[-30px] sm:-mx-[30px] sm:-mb-[30px] sm:mt-6 sm:px-[30px] sm:pb-5 sm:pt-4">
              <button type="button" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-[#dce7ed] bg-[#f7fbff] px-3 py-2 text-[13px] font-semibold text-[#123b55] transition-colors hover:border-[#168bc9] hover:bg-[#eaf6fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" onClick={() => window.print()}><FileText size={16} /> Imprimer</button>
              <button type="button" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#087fb5] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0f739f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" onClick={() => setSelectedStudent(null)}>Fermer</button>
            </div>
          </section>
        </div>
      )}

      {selectedOffer && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[rgba(15,36,66,0.55)] p-4 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedOffer(null);
        }}>
          <section className="relative max-h-[90vh] w-full max-w-[700px] overflow-auto rounded-3xl border border-[#e2edf4] bg-white p-5 shadow-[0_28px_90px_rgba(15,36,66,0.24)] sm:p-8" role="dialog" aria-modal="true" aria-labelledby="offer-detail-title">
            <button type="button" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[#f7fbff] text-[#173a52] transition-colors hover:bg-[#168bc9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" aria-label="Fermer" onClick={() => setSelectedOffer(null)}><X size={20} /></button>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087fb5]">DÉTAIL DE L’OFFRE</p>
            <h2 className="mb-5 text-2xl font-bold text-[#173a52]" id="offer-detail-title">{selectedOffer.titre}</h2>
            <div className="grid grid-cols-1 gap-3 [&>p]:rounded-xl [&>p]:border [&>p]:border-[#e2edf4] [&>p]:bg-[#f7fbff] [&>p]:p-3 sm:grid-cols-2">
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Entreprise</strong>{selectedOffer.entreprise?.nom || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Contact</strong>{selectedOffer.entreprise?.user?.email || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Statut</strong>{statusLabels[selectedOffer.statut] || selectedOffer.statut || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Visibilité</strong>{selectedOffer.visible ? "Visible" : "Masquée"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Lieu</strong>{selectedOffer.lieu || "Non précisé"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Places</strong>{selectedOffer.places ?? "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Durée</strong>{selectedOffer.duree || "Non précisée"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Candidatures</strong>{selectedOffer.candidatures_count || 0}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Description</strong>{selectedOffer.description || "Aucune description renseignée."}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Compétences</strong>{selectedOffer.competences || "Non précisées"}</p>
            </div>
            <div className="sticky bottom-[-25px] -mx-5 -mb-5 mt-5 flex flex-wrap justify-end gap-2 border-t border-[#e2edf4] bg-white px-5 pb-[17px] pt-3.5 sm:bottom-[-30px] sm:-mx-[30px] sm:-mb-[30px] sm:mt-6 sm:px-[30px] sm:pb-5 sm:pt-4">
              <button type="button" className="inline-flex min-h-8 items-center justify-center gap-2 rounded-lg border border-[#dce7ed] bg-[#f7fbff] px-2.5 py-1.5 text-xs font-semibold text-[#123b55] transition-colors hover:border-[#168bc9] hover:bg-[#168bc9] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5] disabled:cursor-not-allowed disabled:opacity-55" disabled={busy} onClick={() => {
                const offer = selectedOffer;
                setSelectedOffer(null);
                runAction(() => toggleOfferVisibility(offer.id), offer.visible ? "Offre masquée." : "Offre rendue visible.");
              }}>
                {selectedOffer.visible ? <><EyeOff size={15} /> Masquer l’offre</> : <><Eye size={15} /> Rendre visible</>}
              </button>
              <button type="button" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#087fb5] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0f739f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" onClick={() => setSelectedOffer(null)}>Fermer</button>
            </div>
          </section>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[rgba(15,36,66,0.55)] p-4 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedUser(null);
        }}>
          <section className="relative max-h-[90vh] w-full max-w-[700px] overflow-auto rounded-3xl border border-[#e2edf4] bg-white p-5 shadow-[0_28px_90px_rgba(15,36,66,0.24)] sm:p-8" role="dialog" aria-modal="true" aria-labelledby="user-detail-title">
            <button type="button" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[#f7fbff] text-[#173a52] transition-colors hover:bg-[#168bc9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" aria-label="Fermer" onClick={() => setSelectedUser(null)}><X size={20} /></button>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087fb5]">DÉTAIL DU COMPTE</p>
            <h2 className="mb-5 text-2xl font-bold text-[#173a52]" id="user-detail-title">{selectedUser.name}</h2>
            <div className="grid grid-cols-1 gap-3 [&>p]:rounded-xl [&>p]:border [&>p]:border-[#e2edf4] [&>p]:bg-[#f7fbff] [&>p]:p-3 sm:grid-cols-2">
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">E-mail</strong>{selectedUser.email || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Rôle</strong>{selectedUser.role || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Statut</strong>{selectedUser.deleted_at ? "Supprimé" : selectedUser.statut || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Code étudiant</strong>{selectedUser.student_id || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Entreprise</strong>{selectedUser.company_name || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Fonction</strong>{selectedUser.position || "—"}</p>
              <p className="grid gap-1 break-words text-sm text-[#173a52]"><strong className="text-[11px] font-bold text-[#536b7d]">Programme</strong>{selectedUser.program || "—"}</p>
            </div>
            <div className="sticky bottom-[-25px] -mx-5 -mb-5 mt-5 flex flex-wrap justify-end gap-2 border-t border-[#e2edf4] bg-white px-5 pb-[17px] pt-3.5 sm:bottom-[-30px] sm:-mx-[30px] sm:-mb-[30px] sm:mt-6 sm:px-[30px] sm:pb-5 sm:pt-4">
              {!selectedUser.deleted_at && (
                <>
                  <button type="button" className="inline-flex min-h-8 items-center justify-center gap-2 rounded-lg border border-[#dce7ed] bg-[#f7fbff] px-2.5 py-1.5 text-xs font-semibold text-[#123b55] transition-colors hover:border-[#168bc9] hover:bg-[#168bc9] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" onClick={() => {
                    setEditingUser(selectedUser);
                    setSelectedUser(null);
                  }}>Identifiants</button>
                  <button type="button" className="inline-flex min-h-8 items-center justify-center gap-2 rounded-lg border border-[#dce7ed] bg-[#f7fbff] px-2.5 py-1.5 text-xs font-semibold text-[#123b55] transition-colors hover:border-[#168bc9] hover:bg-[#168bc9] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5] disabled:cursor-not-allowed disabled:opacity-55" disabled={busy} onClick={() => {
                    const user = selectedUser;
                    setSelectedUser(null);
                    runAction(
                      () => updateUserStatus(user.id, user.statut === "actif" ? "suspendu" : "actif"),
                      user.statut === "actif" ? "Compte suspendu." : "Compte réactivé."
                    );
                  }}>{selectedUser.statut === "actif" ? "Suspendre" : "Réactiver"}</button>
                  <button type="button" className="inline-flex min-h-8 items-center justify-center gap-2 rounded-lg border border-[#123b55] bg-[#123b55] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#0f739f] hover:bg-[#0f739f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5] disabled:cursor-not-allowed disabled:opacity-55" disabled={busy} onClick={() => {
                    if (!window.confirm(`Supprimer le compte ${selectedUser.email} ?`)) return;
                    const user = selectedUser;
                    setSelectedUser(null);
                    runAction(() => deleteUser(user.id), "Compte supprimé (soft delete).");
                  }}>Supprimer</button>
                </>
              )}
              <button type="button" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#087fb5] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0f739f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" onClick={() => setSelectedUser(null)}>Fermer</button>
            </div>
          </section>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[rgba(15,36,66,0.55)] p-4 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setEditingUser(null);
        }}>
          <section className="relative max-h-[90vh] w-full max-w-[700px] overflow-auto rounded-3xl border border-[#e2edf4] bg-white p-5 shadow-[0_28px_90px_rgba(15,36,66,0.24)] sm:p-8" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
            <button type="button" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[#f7fbff] text-[#173a52] transition-colors hover:bg-[#168bc9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5]" aria-label="Fermer" onClick={() => setEditingUser(null)}><X size={20} /></button>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087fb5]">GESTION DU COMPTE</p>
            <h2 className="mb-5 text-2xl font-bold text-[#173a52]" id="edit-user-title">Modifier les identifiants</h2>
            <form className="grid gap-4" onSubmit={saveUser}>
              <label className="grid gap-2 text-[13px] font-semibold text-[#173a52]">Adresse e-mail<input className="w-full rounded-lg border border-[#dce7ed] bg-white px-3 py-2.5 text-sm font-normal text-[#173a52] outline-none focus-visible:border-[#087fb5] focus-visible:ring-2 focus-visible:ring-[#087fb5]/10" name="email" type="email" defaultValue={editingUser.email} required /></label>
              <label className="grid gap-2 text-[13px] font-semibold text-[#173a52]">Nouveau mot de passe<input className="w-full rounded-lg border border-[#dce7ed] bg-white px-3 py-2.5 text-sm font-normal text-[#173a52] outline-none focus-visible:border-[#087fb5] focus-visible:ring-2 focus-visible:ring-[#087fb5]/10" name="password" type="password" autoComplete="new-password" minLength="8" /></label>
              <label className="grid gap-2 text-[13px] font-semibold text-[#173a52]">Confirmer le mot de passe<input className="w-full rounded-lg border border-[#dce7ed] bg-white px-3 py-2.5 text-sm font-normal text-[#173a52] outline-none focus-visible:border-[#087fb5] focus-visible:ring-2 focus-visible:ring-[#087fb5]/10" name="password_confirmation" type="password" autoComplete="new-password" /></label>
              <button type="submit" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#087fb5] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0f739f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087fb5] disabled:cursor-not-allowed disabled:opacity-55" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
