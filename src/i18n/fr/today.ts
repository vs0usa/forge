import type { Messages } from "../core"

export const today: Messages["today"] = {
  inProgress: (name) => `En cours · ${name}`,
  restCountdown: (time) => `repos ${time}`,

  restDay: "Repos",
  restDayText: "Rien de prévu aujourd'hui. Récupère, ou lance quand même une séance.",
  untitled: "Sans nom",
  pickWorkout: "Choisir un workout",
  schedule: "Planning",

  done: "Fait",
  resume: "Reprendre la séance",
  redo: "Refaire la séance",
  start: "Commencer",
  exercisesUnit: (n) => (n > 1 ? " exos · " : " exo · "),
  setsUnit: (n) => (n > 1 ? " séries · " : " série · "),
  estimate: (minutes) => `~${minutes}`,
  minutesUnit: " min",
  noExercises: "Aucun exercice. Ajouter…",
  targetsLegend: (unit) => `séries × reps · ${unit}`,

  week: "Semaine",

  supplements: "Compléments",
  manage: "Gérer",
  addReminder: "Ajouter un rappel (whey, créatine…)",
  off: "off",
}
