import type { Messages } from "../core"

export const onboarding: Messages["onboarding"] = {
  stepOf: (step, total) => `Étape ${step} sur ${total}`,
  continue: "Continuer",
  skip: "Passer",
  finish: "C'est parti",

  welcomeTitle: "Forge",
  welcomeText:
    "Planifie tes séances, suis-les série par série, et n'oublie plus ni un repos ni un complément.",
  getStarted: "Commencer",
  language: "Langue",

  basicsTitle: "Tes bases",
  basicsText: "Tu pourras tout changer plus tard dans les Réglages.",
  unit: "Unité de poids",
  rest: "Repos entre les séries",
  restHint: "Par défaut pour les nouveaux exercices",

  programTitle: "Ton programme",
  programText: "Pars d'un modèle modifiable, ou crée ta propre séance.",
  choices: {
    own: { title: "Créer le mien", text: "Choisis tes exercices parmi les 880 de la bibliothèque" },
    ppl: { title: "Push / Pull / Legs", text: "3 séances · pecs & épaules, dos, jambes" },
    upperLower: { title: "Haut / Bas", text: "2 séances · haut du corps, bas du corps" },
    fullBody: { title: "Full body", text: "1 séance · tout le corps à chaque fois" },
    later: { title: "Plus tard", text: "Commencer avec un programme vide" },
  },
  workoutNames: {
    push: "Push",
    pull: "Pull",
    legs: "Jambes",
    upper: "Haut du corps",
    lower: "Bas du corps",
    fullBody: "Full body",
  },
  ownName: "Nom de la séance",
  ownNamePlaceholder: "Ma séance",
  addExercises: "Ajouter des exercices",
  addMore: "En ajouter",
  noExercises: "Aucun exercice pour l'instant. Tu peux aussi les ajouter plus tard.",
  templateHint: "Les charges partent de 0 : tu entres les tiennes pendant la première séance.",
  exerciseCount: (n) => (n === 1 ? "1 exercice" : `${n} exercices`),

  scheduleTitle: "Jours d'entraînement",
  scheduleText: "Tes séances s'enchaînent sur ces jours. Les autres jours sont des jours de repos.",
  daysPerWeek: (n) => (n === 1 ? "1 jour par semaine" : `${n} jours par semaine`),
  noDays: "Aucun jour choisi : tu lanceras tes séances toi-même.",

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
