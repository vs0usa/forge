import frNames from "@/data/exercise-names.fr.json"
import raw from "@/data/exercises.json"
import { LOCALES, messagesFor, type Locale } from "@/i18n/core"
import type { Exercise } from "./types"
import { isNonEmpty } from "./guards"

type RawExercise = {
  id: string
  n: string
  l: string
  eq: string
  c: string
  pm: string[]
  sm: string[]
  ins: string[]
  img: number
}

const LEVELS = new Map<string, Exercise["level"]>([
  ["b", "beginner"],
  ["i", "intermediate"],
  ["e", "expert"],
])

export const LIBRARY: Exercise[] = (raw as RawExercise[]).map((e) => ({
  id: e.id,
  name: e.n,
  level: LEVELS.get(e.l) ?? "beginner",
  equipment: e.eq,
  category: e.c,
  primary: e.pm,
  secondary: e.sm,
  instructions: e.ins,
  frames: e.img,
}))

const BY_ID = new Map(LIBRARY.map((e) => [e.id, e]))
/** Library names per language (the library itself is English). Custom exercises keep the name the user typed. */
const NAMES: Record<Locale, Readonly<Partial<Record<string, string>>>> = { en: {}, fr: frNames }

/** Name of an exercise in `locale`. */
export function exerciseLabel(
  ex: Pick<Exercise, "id" | "name" | "custom">,
  locale: Locale,
): string {
  return ex.custom === true ? ex.name : (NAMES[locale][ex.id] ?? ex.name)
}

const sortedLibraries = new Map<Locale, Exercise[]>()

/** The library sorted by name in `locale` (computed once per language). */
export function libraryFor(locale: Locale): Exercise[] {
  let list = sortedLibraries.get(locale)

  if (!list) {
    const collator = new Intl.Collator(locale, { sensitivity: "base", numeric: true })

    list = [...LIBRARY]
    list.sort((a, b) => collator.compare(exerciseLabel(a, locale), exerciseLabel(b, locale)))
    sortedLibraries.set(locale, list)
  }

  return list
}

export function findExercise(id: string, custom: Exercise[] = []): Exercise | undefined {
  return BY_ID.get(id) ?? custom.find((c) => c.id === id)
}

const IMG_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"

export function frameUrls(ex: Exercise | undefined): string[] {
  if (!ex || ex.custom === true || ex.frames === 0) {
    return []
  }

  return Array.from(
    { length: ex.frames },
    (_, i) => `${IMG_BASE}${encodeURIComponent(ex.id)}/${i}.jpg`,
  )
}

/** Label of a library key (muscle, equipment, category) in a `t.catalog` map; unknown keys show as-is. */
export const label = (map: Readonly<Record<string, string>>, key: string) => map[key] ?? key

/** Sensible default tracking mode for an exercise. */
export function defaultMode(ex: Exercise | undefined): "reps" | "time" {
  if (!ex) {
    return "reps"
  }

  if (ex.category === "stretching" || ex.category === "cardio") {
    return "time"
  }

  if (/plank|hold|wall sit|hang\b/iu.test(ex.name)) {
    return "time"
  }

  return "reps"
}

const fold = (t: string) => t.toLowerCase().normalize("NFD").replaceAll(/[̀-ͯ]/gu, "")
/** French gym slang -> words found in the (English) library or in its labels. */
const SYNONYMS: Partial<Record<string, string[]>> = {
  pec: ["chest", "pectoraux"],
  pecs: ["chest", "pectoraux"],
  abdo: ["abdominals", "abdos", "crunch", "plank"],
  abdos: ["abdominals", "abdos", "crunch", "plank"],
  gainage: ["plank", "abdominals"],
  planche: ["plank"],
  dos: ["lats", "middle back", "lower back", "row", "pull"],
  dorsaux: ["lats"],
  jambe: ["quadriceps", "hamstrings", "glutes", "calves"],
  jambes: ["quadriceps", "hamstrings", "glutes", "calves"],
  cuisse: ["quadriceps", "hamstrings"],
  cuisses: ["quadriceps", "hamstrings"],
  quads: ["quadriceps"],
  ischios: ["hamstrings"],
  bras: ["biceps", "triceps", "forearms"],
  epaule: ["shoulders"],
  epaules: ["shoulders"],
  fesses: ["glutes"],
  fessiers: ["glutes"],
  mollets: ["calves"],
  halteres: ["dumbbell"],
  haltere: ["dumbbell"],
  barre: ["barbell"],
  poulie: ["cable"],
  elastique: ["band"],
  developpe: ["press"],
  dc: ["bench press"],
  couche: ["bench"],
  incline: ["incline"],
  traction: ["pull-up", "pullup", "chin-up", "chin"],
  tractions: ["pull-up", "pullup", "chin-up", "chin"],
  pompe: ["push-up", "pushup"],
  pompes: ["push-up", "pushup"],
  dips: ["dip"],
  rowing: ["row"],
  tirage: ["pulldown", "row", "pull"],
  souleve: ["deadlift"],
  sdt: ["deadlift"],
  fentes: ["lunge"],
  fente: ["lunge"],
  accroupi: ["squat"],
  presse: ["leg press"],
  ecarte: ["fly", "flye"],
  oiseau: ["reverse fly", "rear delt"],
  curl: ["curl"],
  corde: ["rope", "jump rope"],
  velo: ["bicycling", "bike"],
  course: ["running", "jog"],
  etirement: ["stretch"],
  etirements: ["stretch"],
}
const haystacks = new WeakMap<Exercise, string>()

/** A library key and its label in every language, so a search matches whichever language the user types in. */
function labels(map: "muscles" | "equipment" | "categories", key: string): string {
  return [key, ...LOCALES.map((l) => label(messagesFor(l).catalog[map], key))].join(" ")
}

function haystack(e: Exercise): string {
  let h = haystacks.get(e)

  if (h === undefined) {
    h = fold(
      `${LOCALES.map((l) => exerciseLabel(e, l)).join(" ")} ${e.primary.map((m) => labels("muscles", m)).join(" ")} ${labels("equipment", e.equipment)} ${labels("categories", e.category)}`,
    )
    haystacks.set(e, h)
  }

  return h
}

export function searchExercises(
  list: Exercise[],
  q: string,
  filters: {
    muscle?: string | null
    equipment?: string | null
    category?: string | null
    locale: Locale
  },
): Exercise[] {
  const tokens = fold(q).split(/\s+/u).filter(Boolean)
  const alternatives = tokens.map((t) =>
    [t].concat(SYNONYMS[t] ?? (t.endsWith("s") ? SYNONYMS[t.slice(0, -1)] : undefined) ?? []),
  )
  const { muscle, equipment, category } = filters
  const query = tokens.join(" ")
  const rank = (e: Exercise) => {
    const name = fold(exerciseLabel(e, filters.locale))
    const words = name.split(/[\s,()/-]+/u)

    if (name === query) {
      return 0
    }

    if (name.startsWith(query)) {
      return 1
    }

    if (tokens.every((t) => words.some((w) => w.startsWith(t)))) {
      return 2
    }

    return tokens.every((t) => name.includes(t)) ? 3 : 4
  }
  const matches = list.filter((e) => {
    if (isNonEmpty(muscle) && !e.primary.includes(muscle)) {
      return false
    }

    if (
      isNonEmpty(equipment) &&
      e.equipment !== equipment &&
      !(equipment === "body only" && e.equipment === "none")
    ) {
      return false
    }

    if (isNonEmpty(category) && e.category !== category) {
      return false
    }

    if (alternatives.length === 0) {
      return true
    }

    const hay = haystack(e)

    return alternatives.every((alts) => alts.some((t) => hay.includes(t)))
  })

  if (tokens.length === 0) {
    return matches
  }

  const ranks = new Map(matches.map((e) => [e, rank(e)]))

  matches.sort((a, b) => (ranks.get(a) ?? 4) - (ranks.get(b) ?? 4))

  return matches
}
