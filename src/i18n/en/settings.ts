export const settings = {
  title: "Settings",
  /** Footer under the last section. */
  footer: (version: string) => `Forge ${version} · Animations: free-exercise-db (public domain)`,
  permission: {
    title: "Notifications off",
    text: "Without them, no whey / creatine reminders and no rest-end alerts with the screen off.",
    enable: "Enable",
  },
  supplements: {
    title: "Supplement reminders",
    add: "+ Add",
    empty: "No reminders yet. Add your whey, creatine, vitamins…",
    everyDay: "every day",
    noDay: "no days",
  },
  workoutReminder: {
    title: "Workout reminder",
    toggle: "On training days",
    toggleHint: "Notification with the planned workout",
    time: "Time",
  },
  training: {
    title: "Training",
    unit: "Weight unit",
    unitAlertTitle: (unit: string) => `Switch to ${unit}?`,
    unitAlertText: (unit: string) =>
      `All loads (workouts and history) will be converted to ${unit}.`,
    convert: "Convert",
    defaultRest: "Default rest",
    defaultRestHint: "new exercises",
    timerSounds: "Timer sounds",
    beeps: "3-2-1 beeps",
    beepsHint: "Before the end of a rest / timed set",
    vibrations: "Vibration",
  },
  offline: {
    title: "Offline",
    text: "Animations for the exercises in your workouts are cached automatically. You can also download the whole library (~60 MB).",
    progress: (done: number, total: number) => `${done}/${total} images`,
    downloadAll: "Download all",
  },
  data: {
    title: "Data",
    testNotification: "Send a test notification",
    testSentTitle: "Sent",
    testSentText: "It will arrive in 3 seconds.",
    clearHistory: "Clear history",
    clearHistoryTitle: "Clear all history?",
    clearHistoryText: "Workouts and reminders are kept.",
    clear: "Clear",
    resetAll: "Reset everything",
    resetAllTitle: "Reset everything?",
    resetAllText:
      "Workouts, schedule, history and reminders are deleted, and the setup starts again.",
    reset: "Reset",
  },
}
