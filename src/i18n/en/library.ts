/** Exercise library tab, and the exercise picker that reuses it. */
export const library = {
  title: "Exercises",
  create: "+ Create",
  favorites: "★ Favorites",
  /** Appended to a favorite exercise's name. */
  favoriteMark: " ★",
  count: (n: number) => (n === 1 ? "1 exercise" : `${n} exercises`),
  noMatch: "No exercises match.",
  clearAll: "Clear search and filters",
  searchPlaceholder: "Search: squat, chest, dumbbells…",
  clearSearch: "Clear",
  filters: "Filters",
  equipment: "Equipment",
  type: "Type",
  /** Row subtitle: "Custom · Chest, Triceps · Dumbbells" */
  exerciseMeta: (custom: boolean, muscles: string, equipment: string) =>
    `${custom ? "Custom · " : ""}${muscles} · ${equipment}`,
  pickerTitle: "Add exercises",
  newCustom: "+ Custom exercise",
  addSelected: (n: number) => (n === 1 ? "Add 1 exercise" : `Add ${n} exercises`),
  selectPrompt: "Select exercises",
}
