import type { Messages } from "../core"

export const summary: Messages["summary"] = {
  notFound: "Séance introuvable.",
  wellDone: "Bien joué 🏆",
  duration: "durée",
  sets: (n) => (n > 1 ? "séries" : "série"),
  reps: "reps",
  volume: (unit) => `volume (${unit})`,
  newRecords: (n) => {
    const plural = n > 1

    return `${n} nouveau${plural ? "x" : ""} record${plural ? "s" : ""} de charge`
  },
  details: "Détail",
  prBadge: " · PR",
  setLine: (timed, amount, weight, unit) =>
    `${timed ? `${amount} s` : `${amount} reps`}${weight === undefined || weight === 0 ? "" : ` × ${weight} ${unit}`}`,
  done: "Terminer",
  deleteWorkout: "Supprimer cette séance",
  deleteTitle: "Supprimer la séance ?",
  deleteMessage: "Action définitive.",
}
