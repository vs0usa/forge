import type { Messages } from "../core"

export const library: Messages["library"] = {
  title: "Exos",
  create: "+ Créer",
  favorites: "★ Favoris",
  favoriteMark: " ★",
  count: (n) => `${n} exercice${n > 1 ? "s" : ""}`,
  noMatch: "Aucun exercice ne correspond.",
  clearAll: "Effacer la recherche et les filtres",
  searchPlaceholder: "Rechercher : squat, pecs, haltères…",
  clearSearch: "Effacer",
  filters: "Filtres",
  equipment: "Matériel",
  type: "Type",
  exerciseMeta: (custom, muscles, equipment) =>
    `${custom ? "Perso · " : ""}${muscles} · ${equipment}`,
  pickerTitle: "Ajouter des exercices",
  newCustom: "+ Exercice perso",
  addSelected: (n) => `Ajouter ${n} exercice${n > 1 ? "s" : ""}`,
  selectPrompt: "Sélectionne des exercices",
}
