const statuses = {
  candidature: {
    EN_ATTENTE: ["En attente", "amber"],
    ACCEPTEE: ["Acceptée", "blue"],
    EN_COURS: ["Stage en cours", "blue"],
    TERMINE: ["Stage terminé", "green"],
    REFUSEE: ["Candidature refusée", "red"],
    ANNULEE: ["Candidature annulée", "gray"],
  },
  offre: {
    OUVERTE: ["Ouverte", "green"],
    FERMEE: ["Clôturée", "gray"],
  },
  visibilite: {
    visible: ["Visible", "blue"],
    masquee: ["Masquée", "gray"],
  },
  compte: {
    actif: ["Actif", "green"],
    suspendu: ["Suspendu", "amber"],
    supprime: ["Supprimé", "gray"],
  },
  tache: {
    A_FAIRE: ["À faire", "gray"],
    EN_COURS: ["En cours", "blue"],
    A_VALIDER: ["À valider", "amber"],
    EN_ATTENTE_VALIDATION: ["En attente de validation", "amber"],
    CORRECTIONS_DEMANDEES: ["Corrections demandées", "amber"],
    VALIDEE: ["Validée", "green"],
  },
};

export default function StatusBadge({ type, value }) {
  const [label, tone] = statuses[type]?.[value] || ["Statut inconnu", "gray"];

  return <span className="status-badge" data-tone={tone}>{label}</span>;
}
