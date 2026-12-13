import type { Messages } from "../core"

export const workouts: Messages["workouts"] = {
  title: "Programme",
  subtitle: "Quelle séance tombe quel jour.",
  freeSession: "Séance libre",
  untitled: "Sans nom",
  menuTitle: "Séance",
  duplicate: "Dupliquer",
  deleteTitle: (name) => `Supprimer « ${name} » ?`,
  deleteText: "L'historique des séances est conservé.",
  week: "Semaine",
  rest: "Repos",
  listTitle: (count) => `Séances · ${count}`,
  new: "+ Nouvelle",
  emptyTitle: "Aucune séance",
  emptyText: "Crée ta première séance et ajoute des exos depuis la librairie.",
  create: "Créer une séance",
  summary: (exercises, sets, minutes) =>
    `${exercises} exo${exercises > 1 ? "s" : ""} · ${sets} série${sets > 1 ? "s" : ""}${minutes === 0 ? "" : ` · ~${minutes} min`}`,
  options: "Options",
  startNamed: (name) => `Démarrer ${name}`,
  copyName: (name) => `${name} (copie)`,
}
