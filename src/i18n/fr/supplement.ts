import type { Messages } from "../core"

export const supplement: Messages["supplement"] = {
  newTitle: "Nouveau rappel",
  nameRequired: "Donne un nom au rappel",
  daysRequiredTitle: "Choisis au moins un jour",
  daysRequiredText: "Sinon le rappel ne sonnera jamais.",
  namePlaceholder: "Nom (ex : Whey)",
  dosePlaceholder: "Dose (ex : 30 g, 1 scoop)",
  enabled: "Notification active",
  takenHint:
    "La notification a un bouton « Pris ✓ » qui coche le complément pour la journée sur l'écran d'accueil.",
  deleteTitle: "Supprimer ce rappel ?",
  presets: [
    { name: "Whey", dose: "30 g" },
    { name: "Créatine", dose: "5 g" },
    { name: "Oméga-3", dose: "2 gélules" },
    { name: "Vitamine D", dose: "1 goutte" },
    { name: "Magnésium", dose: "300 mg" },
    { name: "Eau", dose: "500 ml" },
  ],
  times: "Heures",
  removeTime: "Retirer cette heure",
  addTime: "+ Heure",
  days: "Jours",
  allDays: "Tous",
  weekdays: "Semaine",
  trainingDays: "Jours de séance",
  color: "Couleur",
  colorLabel: (color) => `Couleur ${color}`,
}
