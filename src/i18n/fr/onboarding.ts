import type { Messages } from "../core"

export const onboarding: Messages["onboarding"] = {
  stepOf: (step, total) => `Étape ${step} sur ${total}`,
  continue: "Continuer",
  finish: "C'est parti",

  welcomeTitle: "Forge",
  welcomeText:
    "Planifie tes séances, suis-les série par série, et n'oublie plus ni un repos ni un complément.",
  getStarted: "Commencer",

  basicsTitle: "Tes bases",
  basicsText: "Tu pourras tout changer plus tard dans les Réglages.",
  unit: "Unité de poids",
  rest: "Repos entre les séries",
  restHint: "Par défaut pour les nouveaux exercices",

  weekTitle: "Ta semaine",
  weekText:
    "Planifie chaque jour : crée sa séance, ou fais-en un jour de repos. Séries, répétitions et charges se règlent plus tard.",
  notPlanned: "À planifier",
  workout: "Séance",
  workoutName: "Nom de la séance",
  addExercises: "Ajouter des exercices",
  addMore: "En ajouter",
  noExercises: "Ajoute au moins un exercice.",
  exerciseCount: (n) => (n === 1 ? "1 exercice" : `${n} exercices`),
  daysLeft: (n) => (n === 1 ? "Encore 1 jour à planifier" : `Encore ${n} jours à planifier`),

  remindersTitle: "Rappels",
  remindersText:
    "Forge peut te rappeler tes séances et tes compléments. Tout fonctionne hors ligne.",
  workoutReminder: "Me rappeler les jours d'entraînement",
  supplementsTitle: "Compléments",
  supplementsHint: "Rappel quotidien, modifiable dans l'onglet Aujourd'hui.",
  supplements: {
    creatine: { name: "Créatine", dose: "5 g" },
    whey: { name: "Whey", dose: "30 g" },
    vitaminD: { name: "Vitamine D", dose: "1 gélule" },
    omega3: { name: "Oméga-3", dose: "2 gélules" },
    magnesium: { name: "Magnésium", dose: "300 mg" },
  },
  permissionHint: "Ton téléphone va demander l'autorisation d'envoyer des notifications.",
}
