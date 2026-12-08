import type { Messages } from "../core"

export const editor: Messages["editor"] = {
  notFound: "Workout introuvable.",
  defaultName: "Mon workout",
  namePlaceholder: "Nom du workout",
  notesPlaceholder: "Notes (optionnel)",
  color: (c) => `Couleur ${c}`,
  days: "Jours",
  daysHint:
    "Un jour = un workout. Un jour en pointillés est déjà pris : le choisir remplace l'ancien.",
  exercises: (minutes) => `Exercices · ~${minutes} min`,
  addExercises: "Ajouter des exercices",
  reps: "Reps",
  time: "Temps",
  rest: (label) => `repos · ${label}`,
  setNumber: "#",
  duration: "Durée",
  weight: "Poids",
  load: "Lest",
  addSet: "Ajouter une série",
  notePlaceholder: "Note : tempo, prise, réglage machine…",
  deletedExercise: "Exercice supprimé",
  reorder: "Réorganiser",
  reorderHint: "Maintiens un exercice, puis fais-le glisser à sa nouvelle place.",
  moveUp: "Monter",
  moveDown: "Descendre",
  removeSet: (n) => `Supprimer la série ${n}`,
}
