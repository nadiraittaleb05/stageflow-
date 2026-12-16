import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Download, FileCheck2, FilePlus2 } from "./icons.jsx";
import FormField from "./FormField.jsx";
import StatusBadge from "./StatusBadge.jsx";
import {
  createStageTask, downloadStageTaskAttachment, getStageTasks, reviewStageTask, startStageTask, submitStageTask,
} from "../services/stageTasks.js";
import "../styles/stage-tasks.css";

function taskStatus(task, lastSubmission, company) {
  if (task.statut === "EN_COURS" && lastSubmission?.decision === "A_CORRIGER") return "CORRECTIONS_DEMANDEES";
  if (task.statut === "A_VALIDER" && !company) return "EN_ATTENTE_VALIDATION";
  return task.statut;
}
const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const formatDeadline = (date) => dateFormat.format(new Date(`${date}T12:00:00`));

function groupByWeek(tasks) {
  const weeks = new Map();
  const sorted = [...tasks].sort((a, b) => a.echeance.localeCompare(b.echeance) || a.id - b.id);
  for (const task of sorted) {
    const monday = new Date(`${task.echeance}T12:00:00Z`);
    monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
    const key = monday.toISOString().slice(0, 10);
    if (!weeks.has(key)) {
      const sunday = new Date(monday);
      sunday.setUTCDate(sunday.getUTCDate() + 6);
      weeks.set(key, { label: `Du ${shortDate.format(monday)} au ${shortDate.format(sunday)} ${sunday.getUTCFullYear()}`, tasks: [] });
    }
    weeks.get(key).tasks.push(task);
  }
  return [...weeks.values()];
}

function TaskEditor({ mode, busy, errors, onSave, onCancel }) {
  function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (mode === "submit" && !fields.get("fichier")?.size) fields.delete("fichier");
    onSave(fields);
  }

  return (
    <form className="stage-task-form" onSubmit={handleSubmit}>
      <fieldset disabled={busy}>
        {mode === "create" && (
          <>
            <div className="stage-task-form-columns">
              <FormField label="Titre de la tâche" error={errors?.titre?.[0]}><input name="titre" maxLength={160} required /></FormField>
              <FormField label="Échéance" error={errors?.echeance?.[0]}><input name="echeance" type="date" required /></FormField>
            </div>
            <FormField label="Consignes (facultatif)" error={errors?.description?.[0]}><textarea name="description" rows={3} maxLength={5000} /></FormField>
          </>
        )}
        {mode === "submit" && (
          <>
            <p>Ajoutez un commentaire, un lien ou une pièce jointe.</p>
            <FormField label="Commentaire" error={errors?.commentaire?.[0]}><textarea name="commentaire" rows={3} maxLength={5000} /></FormField>
            <div className="stage-task-form-columns">
              <FormField label="Lien vers le travail" error={errors?.lien?.[0]}><input name="lien" type="url" placeholder="https://" maxLength={2048} /></FormField>
              <FormField label="Pièce jointe" error={errors?.fichier?.[0]} hint="PDF, DOCX, XLSX, PPTX, PNG ou JPG · 5 Mo max."><input name="fichier" type="file" accept=".pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg" /></FormField>
            </div>
          </>
        )}
        {mode === "correct" && (
          <FormField label="Corrections attendues" error={errors?.retour?.[0]}><textarea name="retour" rows={3} maxLength={5000} required /></FormField>
        )}
        <div className="stage-task-actions">
          <button type="submit" className="company-primary">{busy ? "Enregistrement…" : { create: "Créer la tâche", submit: "Soumettre pour validation", correct: "Envoyer les corrections" }[mode]}</button>
          <button type="button" className="company-secondary" onClick={onCancel}>Annuler</button>
        </div>
      </fieldset>
    </form>
  );
}

function Submission({ stageId, taskId, submission, currentCorrection = false }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  async function download() {
    setDownloading(true);
    setError("");
    try {
      const file = await downloadStageTaskAttachment(stageId, taskId, submission.id);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = submission.fichier_nom;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="stage-task-submission">
      <p className="stage-task-date">Soumise le {dateFormat.format(new Date(submission.created_at))}</p>
      {submission.commentaire && <p className="stage-task-text">{submission.commentaire}</p>}
      <div className="stage-task-resources">
        {submission.lien && <a href={submission.lien} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={15} /> Ouvrir le lien</a>}
        {submission.fichier_nom && <button type="button" disabled={downloading} onClick={download}><Download size={15} /> {downloading ? "Téléchargement…" : submission.fichier_nom}</button>}
      </div>
      {error && <p className="company-alert" role="alert">{error}</p>}
      {submission.retour && <p className="stage-task-feedback"><strong>{currentCorrection ? "Retour de l’entreprise" : "Corrections demandées"}</strong><span>{submission.retour}</span></p>}
      {submission.decision === "VALIDEE" && <p className="stage-task-date">Travail validé par l’entreprise</p>}
    </div>
  );
}

function TaskBoard({ stage, company }) {
  const [planning, setPlanning] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editor, setEditor] = useState(null);
  const stageId = stage.id;

  useEffect(() => {
    const controller = new AbortController();
    getStageTasks(stageId, controller.signal).then((data) => {
      if (!controller.signal.aborted) setPlanning(data);
    }).catch((failure) => {
      if (!controller.signal.aborted) setError(failure.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [stageId, loadAttempt]);

  function reload() {
    setError("");
    setActionError(null);
    setNotice("");
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }

  function openEditor(mode, taskId) {
    setActionError(null);
    setNotice("");
    setEditor({ mode, taskId });
  }

  async function save(action, message, taskId) {
    setBusy(true);
    setActionError(null);
    setNotice("");
    try {
      const changed = await action();
      setPlanning((current) => ({
        ...current,
        taches: [...current.taches.filter((task) => task.id !== changed.id), changed],
      }));
      setEditor(null);
      setNotice(message);
    } catch (failure) {
      setActionError({ taskId, message: failure.message, fields: failure.fields });
    } finally {
      setBusy(false);
    }
  }

  const tasks = planning?.taches || [];
  const modifiable = planning?.modifiable && stage.statut === "EN_COURS";
  const done = tasks.filter((task) => task.statut === "VALIDEE").length;
  const controlsDisabled = busy || loading;

  return (
    <div className="stage-task-board" aria-busy={loading}>
      <div className="stage-task-overview">
        <div>
          <h3>{stage.offre?.titre || "Planning du stage"}</h3>
          <p>{stage.statut === "TERMINE" || planning?.modifiable === false ? "Stage terminé · Lecture seule" : "Stage en cours"}</p>
        </div>
        <div className="stage-task-actions">
          <button type="button" className="company-secondary" onClick={reload} disabled={controlsDisabled}>Actualiser</button>
          {company && modifiable && editor?.mode !== "create" && (
            <button type="button" className="company-primary" disabled={controlsDisabled} onClick={() => openEditor("create")}><FilePlus2 size={17} /> Nouvelle tâche</button>
          )}
        </div>
        {tasks.length > 0 && (
          <div className="stage-task-progress">
            <progress aria-label="Tâches validées" value={done} max={tasks.length} />
            <span>{done} / {tasks.length} tâches validées</span>
          </div>
        )}
      </div>

      {loading && <p className="stage-task-message" role="status">Chargement du planning…</p>}
      {error && <p className="company-alert" role="alert">{error}</p>}
      {actionError && !actionError.taskId && !actionError.fields && <p className="company-alert" role="alert">{actionError.message}</p>}
      {notice && <p className="company-success" role="status">{notice}</p>}

      {modifiable && editor?.mode === "create" && (
        <TaskEditor mode="create" busy={controlsDisabled} errors={actionError?.fields} onCancel={() => setEditor(null)} onSave={(fields) => save(
          () => createStageTask(stageId, Object.fromEntries(fields)), "La tâche a été ajoutée au planning.",
        )} />
      )}

      {!loading && planning && tasks.length === 0 && (
        <div className="company-empty">{company && modifiable ? "Aucune tâche pour ce stage. Ajoutez la première tâche au planning." : "Aucune tâche dans ce planning."}</div>
      )}

      {groupByWeek(tasks).map((week) => (
        <section key={week.label} className="stage-task-week">
          <h3>{week.label}</h3>
          {week.tasks.map((task) => {
            const [latest, ...history] = task.soumissions;
            const displayStatus = taskStatus(task, latest, company);
            const canSubmit = modifiable && !company && ["A_FAIRE", "EN_COURS"].includes(task.statut);
            const canReview = modifiable && company && task.statut === "A_VALIDER" && latest;
            const editing = editor?.taskId === task.id;

            return (
              <article className="stage-task-card" key={task.id}>
                <div className="stage-task-card-header">
                  <div><h4>{task.titre}</h4><p className="stage-task-date">Échéance le <time dateTime={task.echeance}>{formatDeadline(task.echeance)}</time></p></div>
                  <StatusBadge type="tache" value={displayStatus} />
                </div>
                {task.description && <p className="stage-task-text">{task.description}</p>}
                {latest && <Submission stageId={stageId} taskId={task.id} submission={latest} currentCorrection={displayStatus === "CORRECTIONS_DEMANDEES"} />}
                {history.length > 0 && (
                  <details className="stage-task-history">
                    <summary>Soumissions précédentes ({history.length})</summary>
                    {history.map((submission) => <Submission key={submission.id} stageId={stageId} taskId={task.id} submission={submission} />)}
                  </details>
                )}
                {actionError?.taskId === task.id && (!editing || !actionError.fields) && <p className="company-alert" role="alert">{actionError.message}</p>}
                {canSubmit && !editing && (
                  <div className="stage-task-actions">
                    {task.statut === "A_FAIRE" && <button type="button" className="company-secondary" disabled={controlsDisabled} onClick={() => save(() => startStageTask(stageId, task.id), "La tâche est en cours.", task.id)}>Démarrer</button>}
                    <button type="button" className="company-primary" disabled={controlsDisabled} onClick={() => openEditor("submit", task.id)}>{latest ? "Soumettre de nouveau" : "Soumettre le travail"}</button>
                  </div>
                )}
                {canReview && !editing && (
                  <div className="stage-task-actions">
                    <button type="button" className="company-primary" disabled={controlsDisabled} onClick={() => save(() => reviewStageTask(stageId, task.id, latest.id, { decision: "VALIDEE" }), "Le travail a été validé.", task.id)}><Check size={16} /> Valider</button>
                    <button type="button" className="company-secondary" disabled={controlsDisabled} onClick={() => openEditor("correct", task.id)}>Demander des corrections</button>
                  </div>
                )}
                {editing && editor.mode === "submit" && canSubmit && (
                  <TaskEditor mode="submit" busy={controlsDisabled} errors={actionError?.fields} onCancel={() => setEditor(null)} onSave={(fields) => save(
                    () => submitStageTask(stageId, task.id, fields), "Le travail a été soumis à l’entreprise.", task.id,
                  )} />
                )}
                {editing && editor.mode === "correct" && canReview && (
                  <TaskEditor mode="correct" busy={controlsDisabled} errors={actionError?.fields} onCancel={() => setEditor(null)} onSave={(fields) => save(
                    () => reviewStageTask(stageId, task.id, latest.id, { decision: "A_CORRIGER", retour: fields.get("retour") }), "Les corrections ont été communiquées à l’étudiant.", task.id,
                  )} />
                )}
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}

export default function StageTasks({ applications, company = false, selectedId, onSelect }) {
  const stages = applications.filter(({ statut }) => statut === "EN_COURS" || statut === "TERMINE");
  const stage = stages.find(({ id }) => id === selectedId) || stages.find(({ statut }) => statut === "EN_COURS") || stages[0];

  return (
    <section className="stage-tasks" aria-labelledby="stage-tasks-title">
      <div className="stage-tasks-header">
        <div><h2 id="stage-tasks-title"><FileCheck2 size={22} /> Planning des tâches</h2><p>{company ? "Attribuez des tâches et validez les travaux de vos stagiaires." : "Consultez vos échéances et soumettez votre travail à l’entreprise."}</p></div>
        {stage && (company || stages.length > 1) && (
          <label className="stage-task-selector">{company ? "Stagiaire et stage" : "Stage"}
            <select value={stage.id} onChange={(event) => onSelect(Number(event.target.value))}>
              {stages.map((item) => (
                <option key={item.id} value={item.id}>
                  {company ? `${item.etudiant?.prenom || ""} ${item.etudiant?.nom || ""} · ` : ""}{item.offre?.titre}{item.statut === "TERMINE" ? " (terminé)" : ""}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {stage ? <TaskBoard key={stage.id} stage={stage} company={company} /> : <p className="company-empty">Le planning sera disponible lorsqu’un stage aura débuté.</p>}
    </section>
  );
}
