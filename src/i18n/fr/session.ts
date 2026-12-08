import type { Messages } from "../core"

export const session: Messages["session"] = {
  freeWorkout: "Séance libre",
  unnamedWorkout: "Workout",
  exercise: "Exercice",
  deletedExercise: "Exercice supprimé",

  noActive: "Aucune séance en cours",
  emptyTitle: "Séance vide",
  emptyText: "Ajoute des exercices pour commencer.",
  addExercises: "Ajouter des exercices",

  minimize: "Réduire",
  options: "Options",
  finish: "Terminer",

  minimizeInBackground: "Réduire (continuer en fond)",
  startRest: "Démarrer un repos",
  discardWorkout: "Abandonner la séance",
  discardTitle: "Abandonner ?",
  discardMessage: "La séance ne sera pas enregistrée.",
  discard: "Abandonner",

  exerciseOf: (n, total, rest) => `Exercice ${n}/${total} · repos ${rest}`,
  lastTime: "Dernière fois : ",
  setNumber: "#",
  duration: "Durée",
  reps: "Reps",
  weight: "Charge",
  addSet: "Série",
  removeExercise: "Retirer l'exo",
  removeExerciseTitle: "Retirer cet exercice de la séance ?",

  stop: "Arrêter",
  startTimer: "Lancer le chrono",
  complete: "Valider",
  completeSet: "Valider la série",
  undoComplete: "Annuler la validation",
  deleteSetTitle: (n) => `Supprimer la série ${n} ?`,

  stopUpper: "STOP",
  completeUpper: "VALIDER",
  showSetsUpper: "VOIR LES SÉRIES",
  skipUpper: "PASSER",
  letsGo: "C'EST REPARTI",
  setInProgress: "SÉRIE EN COURS",
  restUpper: "REPOS",
  rest: "Repos",
  set: "Série",
  exerciseSet: (name, n) => `${name} · série ${n}`,
  showSets: "Voir les séries",
  nextUpper: "SUIVANT",
  finishedUpper: "TERMINÉ",
  allSetsDone: "Toutes les séries sont faites",
  nextSet: (n, total, detail) => `série ${n}/${total} · ${detail}`,

  noSetsTitle: "Aucune série validée",
  noSetsMessage: "Rien à enregistrer. Abandonner la séance ?",
  keepGoing: "Continuer",
  finishTitle: "Terminer la séance ?",
  finishMessage: (remaining) => {
    const s = remaining > 1 ? "s" : ""

    return `Il reste ${remaining} série${s} non validée${s}. Elles ne seront pas enregistrées.`
  },
  allDoneTitle: "Séance terminée 🎉",
  allDoneMessage: "Toutes les séries sont faites. Enregistrer la séance ?",
  notYet: "Pas encore",

  inProgressTitle: "Séance en cours",
  inProgressMessage: (name) => `« ${name} » est déjà en cours.`,
  resume: "Reprendre",

  restOverTitle: "⏱️ Repos terminé",
  restOverNext: (name, n) => `Ensuite : ${name} · série ${n}`,
  restOverLast: "Dernière série faite 💪",
  timedSetTitle: "✅ Série terminée",
  timedSetBody: (name, n, seconds) => `${name} · série ${n} (${seconds} s)`,
}
