import type { Messages } from "../core"

export const settings: Messages["settings"] = {
  title: "Réglages",
  footer: (version) => `Forge ${version} · Animations : free-exercise-db (domaine public)`,
  permission: {
    title: "Notifications désactivées",
    text: "Sans elles, pas de rappel whey / créatine ni d'alerte de fin de repos écran éteint.",
    enable: "Activer",
  },
  supplements: {
    title: "Rappels compléments",
    add: "+ Ajouter",
    empty: "Aucun rappel. Ajoute ta whey, ta créatine, tes vitamines…",
    everyDay: "tous les jours",
    noDay: "aucun jour",
  },
  workoutReminder: {
    title: "Rappel de séance",
    toggle: "Les jours d'entraînement",
    toggleHint: "Notification avec la séance prévue",
    time: "Heure",
  },
  training: {
    title: "Entraînement",
    unit: "Unité de charge",
    unitAlertTitle: (unit) => `Passer en ${unit} ?`,
    unitAlertText: (unit) =>
      `Toutes les charges (séances et historique) seront converties en ${unit}.`,
    convert: "Convertir",
    defaultRest: "Repos par défaut",
    defaultRestHint: "nouveaux exos",
    timerSounds: "Sons du minuteur",
    beeps: "Bips 3-2-1",
    beepsHint: "Avant la fin du repos / d'une série chrono",
    vibrations: "Vibrations",
  },
  offline: {
    title: "Hors-ligne",
    text: "Les animations des exos de tes séances sont gardées en cache automatiquement. Tu peux aussi télécharger toute la librairie (~60 Mo).",
    progress: (done, total) => `${done}/${total} images`,
    downloadAll: "Tout télécharger",
    downloaded: "Toute la librairie est téléchargée.",
    incomplete: "Certaines images n'ont pas pu être téléchargées. Réessaie avec du réseau.",
  },
  data: {
    title: "Données",
    testNotification: "Tester une notification",
    testSentTitle: "Envoyée",
    testSentText: "Elle arrive dans 3 secondes.",
    clearHistory: "Effacer l'historique",
    clearHistoryTitle: "Effacer tout l'historique ?",
    clearHistoryText: "Les séances et rappels sont conservés.",
    clear: "Effacer",
    resetAll: "Tout réinitialiser",
    resetAllTitle: "Tout réinitialiser ?",
    resetAllText:
      "Séances, planning, historique et rappels sont supprimés, et la configuration recommence.",
    reset: "Réinitialiser",
  },
}
