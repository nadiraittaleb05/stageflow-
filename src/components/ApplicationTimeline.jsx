import { Check } from "./icons.jsx";

function getSteps(status) {
  const submitted = { label: "Candidature envoyée", state: "done" };
  if (status === "REFUSEE") return [submitted, { label: "Candidature refusée", state: "current", tone: "red" }];
  if (status === "ANNULEE") return [submitted, { label: "Candidature annulée", state: "current", tone: "gray" }];
  if (status === "ACCEPTEE") return [submitted, { label: "Candidature acceptée", state: "current", tone: "blue" }];

  const started = status === "EN_COURS";
  const finished = status === "TERMINE";
  return [
    { ...submitted, current: status === "EN_ATTENTE" },
    { label: "Stage en cours", state: finished ? "done" : started ? "current" : "pending", tone: "blue" },
    { label: "Stage terminé", state: finished ? "done" : "pending", current: finished },
  ];
}

export default function ApplicationTimeline({ status }) {
  return (
    <ol className="application-timeline" aria-label="Étapes de la candidature">
      {getSteps(status).map(({ label, state, tone, current }) => (
        <li key={label} data-state={state} data-tone={tone} aria-current={current || state === "current" ? "step" : undefined}>
          <span className="application-timeline-mark" aria-hidden="true">{state === "done" && <Check size={13} />}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}
