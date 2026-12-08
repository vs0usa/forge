/** The Today tab. */
export const today = {
  /** "In progress · Push" */
  inProgress: (name: string) => `In progress · ${name}`,
  /** "rest 1:15" */
  restCountdown: (time: string) => `rest ${time}`,

  // rest day
  restDay: "Rest",
  restDayText: "Nothing planned today. Recover, or start a workout anyway.",
  untitled: "Untitled",
  pickWorkout: "Pick a workout",
  schedule: "Schedule",

  // planned workout
  done: "Done",
  resume: "Resume workout",
  redo: "Do it again",
  start: "Start",
  /** Unit after the (bold) exercise count, then a separator: "5 exercises · " */
  exercisesUnit: (n: number) => (n === 1 ? " exercise · " : " exercises · "),
  /** Unit after the (bold) set count, then a separator: "18 sets · " */
  setsUnit: (n: number) => (n === 1 ? " set · " : " sets · "),
  /** Estimated duration, in bold: "~45", followed by `minutesUnit`. */
  estimate: (minutes: number) => `~${minutes}`,
  minutesUnit: " min",
  noExercises: "No exercises. Add…",
  /** Legend of the targets column: "sets × reps · kg" */
  targetsLegend: (unit: string) => `sets × reps · ${unit}`,

  // week
  week: "Week",

  // supplements
  supplements: "Supplements",
  manage: "Manage",
  addReminder: "Add a reminder (whey, creatine…)",
  /** Shown instead of the times of a disabled reminder. */
  off: "off",
}
