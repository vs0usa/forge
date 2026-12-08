/** The running workout: session screen, timers, alerts and timer notifications. */
export const session = {
  /** Name of a session started without a workout. */
  freeWorkout: "Free workout",
  /** Name of a session started from a workout that has no name. */
  unnamedWorkout: "Workout",
  /** Fallback exercise names. */
  exercise: "Exercise",
  deletedExercise: "Deleted exercise",

  noActive: "No workout in progress",
  emptyTitle: "Empty workout",
  emptyText: "Add exercises to get started.",
  addExercises: "Add exercises",

  // top bar
  minimize: "Minimize",
  options: "Options",
  finish: "Finish",

  // menu
  minimizeInBackground: "Minimize (keep running)",
  startRest: "Start a rest",
  discardWorkout: "Discard workout",
  discardTitle: "Discard?",
  discardMessage: "This workout won't be saved.",
  discard: "Discard",

  // current exercise
  /** "Exercise 2/5 · rest 1 min 30" */
  exerciseOf: (n: number, total: number, rest: string) => `Exercise ${n}/${total} · rest ${rest}`,
  /** Followed by the sets of the last session. */
  lastTime: "Last time: ",
  setNumber: "#",
  duration: "Duration",
  reps: "Reps",
  weight: "Weight",
  addSet: "Set",
  removeExercise: "Remove exercise",
  removeExerciseTitle: "Remove this exercise from the workout?",

  // set row
  stop: "Stop",
  startTimer: "Start timer",
  complete: "Complete",
  completeSet: "Complete set",
  undoComplete: "Undo completion",
  deleteSetTitle: (n: number) => `Delete set ${n}?`,

  // timers
  stopUpper: "STOP",
  completeUpper: "DONE",
  showSetsUpper: "SHOW SETS",
  skipUpper: "SKIP",
  letsGo: "LET'S GO",
  setInProgress: "SET IN PROGRESS",
  restUpper: "REST",
  rest: "Rest",
  set: "Set",
  /** "Plank · set 2" */
  exerciseSet: (name: string, n: number) => `${name} · set ${n}`,
  showSets: "Show sets",
  nextUpper: "NEXT",
  finishedUpper: "FINISHED",
  allSetsDone: "All sets done",
  /** "set 2/4 · 10 × 40 kg" */
  nextSet: (n: number, total: number, detail: string) => `set ${n}/${total} · ${detail}`,

  // finishing
  noSetsTitle: "No sets completed",
  noSetsMessage: "Nothing to save. Discard the workout?",
  keepGoing: "Continue",
  finishTitle: "Finish workout?",
  finishMessage: (remaining: number) =>
    remaining === 1
      ? "1 set isn't completed. It won't be saved."
      : `${remaining} sets aren't completed. They won't be saved.`,
  allDoneTitle: "Workout complete 🎉",
  allDoneMessage: "All sets are done. Save the workout?",
  notYet: "Not yet",

  // starting while another session is running
  inProgressTitle: "Workout in progress",
  inProgressMessage: (name: string) => `"${name}" is already in progress.`,
  resume: "Resume",

  // notifications
  restOverTitle: "⏱️ Rest over",
  restOverNext: (name: string, n: number) => `Next: ${name} · set ${n}`,
  restOverLast: "Last set done 💪",
  timedSetTitle: "✅ Set complete",
  timedSetBody: (name: string, n: number, seconds: number) => `${name} · set ${n} (${seconds} s)`,
}
