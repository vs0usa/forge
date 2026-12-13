export const workouts = {
  title: "Program",
  subtitle: "Which workout falls on which day.",
  freeSession: "Free session",
  untitled: "Untitled",
  /** Action sheet title when the workout has no name. */
  menuTitle: "Workout",
  duplicate: "Duplicate",
  deleteTitle: (name: string) => `Delete “${name}”?`,
  deleteText: "Session history is kept.",
  week: "Week",
  rest: "Rest",
  listTitle: (count: number) => `Workouts · ${count}`,
  new: "+ New",
  emptyTitle: "No workouts",
  emptyText: "Create your first workout and add exercises from the library.",
  create: "Create a workout",
  /** "5 exercises · 18 sets · ~55 min" */
  summary: (exercises: number, sets: number, minutes: number) =>
    `${exercises === 1 ? "1 exercise" : `${exercises} exercises`} · ${sets === 1 ? "1 set" : `${sets} sets`}${minutes === 0 ? "" : ` · ~${minutes} min`}`,
  options: "Options",
  startNamed: (name: string) => `Start ${name}`,
  /** Name of a duplicated workout. */
  copyName: (name: string) => `${name} (copy)`,
}
