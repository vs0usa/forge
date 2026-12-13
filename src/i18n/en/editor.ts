/** Workout editor screen and its exercise cards. */
export const editor = {
  notFound: "Workout not found.",
  /** Given to a workout left unnamed. */
  defaultName: "My workout",
  namePlaceholder: "Workout name",
  notesPlaceholder: "Notes (optional)",
  color: (c: string) => `Color ${c}`,
  days: "Days",
  daysHint:
    "One day = one workout. A dashed day is already taken: picking it replaces the old one.",
  exercises: (minutes: number) => (minutes === 0 ? "Exercises" : `Exercises · ~${minutes} min`),
  addExercises: "Add exercises",
  reps: "Reps",
  time: "Time",
  rest: (label: string) => `rest · ${label}`,
  setNumber: "#",
  duration: "Duration",
  weight: "Weight",
  /** Weight column of a timed exercise (extra load, e.g. a weighted plank). */
  load: "Load",
  addSet: "Add set",
  notePlaceholder: "Note: tempo, grip, machine setup…",
  deletedExercise: "Deleted exercise",
  reorder: "Reorder",
  reorderHint: "Hold an exercise, then drag it to its new place.",
  /** Screen reader actions of the reorder rows. */
  moveUp: "Move up",
  moveDown: "Move down",
  removeSet: (n: number) => `Delete set ${n}`,
}
