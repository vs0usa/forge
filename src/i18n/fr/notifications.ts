import type { Messages } from "../core"

export const notifications: Messages["notifications"] = {
  remindersChannel: "Rappels (compléments, séances)",
  timerChannel: "Minuteur de repos",
  taken: "Pris ✓",
  supplementBody: (name) => `C'est l'heure de prendre ta ${name} !`,
  workoutTitle: (name) => `🏋️ C'est jour de ${name === "" ? "séance" : name} !`,
  workoutBody: (exercises, minutes) =>
    `${exercises} exercice${exercises > 1 ? "s" : ""} · ~${minutes} min. Let's go 💪`,
  testTitle: "🔔 Test Forge",
  testBody: "Les notifications fonctionnent !",
}
