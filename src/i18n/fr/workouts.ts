import type { Messages } from "../core"

export const workouts: Messages["workouts"] = {
  title: "Programme",
  subtitle: "Quel workout tombe quel jour.",
  freeSession: "Séance libre",
  untitled: "Sans nom",
  menuTitle: "Workout",
  duplicate: "Dupliquer",
  deleteTitle: (name) => `Supprimer « ${name} » ?`,
  deleteText: "L'historique des séances est conservé.",
  week: "Semaine",
  rest: "Repos",
  listTitle: (count) => `Workouts · ${count}`,
  new: "+ Nouveau",
  emptyTitle: "Aucun workout",
  emptyText: "Crée ton premier workout et ajoute des exos depuis la librairie.",
  create: "Créer un workout",
  summary: (exercises, sets, minutes) =>
    `${exercises} exo${exercises > 1 ? "s" : ""} · ${sets} série${sets > 1 ? "s" : ""} · ~${minutes} min`,
  options: "Options",
  startNamed: (name) => `Démarrer ${name}`,
  copyName: (name) => `${name} (copie)`,
}
