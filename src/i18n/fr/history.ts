import type { Messages } from "../core"

export const history: Messages["history"] = {
  title: "Historique",
  streak: (weeks) => (weeks > 1 ? "semaines de suite" : "semaine de suite"),
  thisWeek: "cette semaine",
  monthSessions: "séances ce mois",
  monthVolume: (unit) => `${unit} ce mois`,
  lastWeeks: (weeks) => `${weeks} dernières semaines`,
  sessions: "Séances",
  emptyTitle: "Pas encore de séance",
  emptyText: "Termine ta première séance et elle apparaîtra ici.",
  sets: (n) => `${n} série${n > 1 ? "s" : ""}`,
}
