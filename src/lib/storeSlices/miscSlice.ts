import type { SessionExercise, Settings } from "../types"
import type { MiscActions, SetStore, State } from "./types"
import { dateKey, uid } from "../format"
import { isNonZero } from "../guards"
import { convertWeight } from "../units"
import { initialState } from "./types"

/** Every stored weight (workouts, history, running session) converted to `unit`. */
function convertAllWeights(s: State, unit: Settings["unit"]): Partial<State> {
  const sets = <T extends { weight?: number }>(list: T[]) =>
    list.map((x) => (isNonZero(x.weight) ? { ...x, weight: convertWeight(x.weight, unit) } : x))
  const sessionEx = (e: SessionExercise) => ({
    ...e,
    targets: sets(e.targets),
    sets: sets(e.sets),
  })

  return {
    settings: { ...s.settings, unit },
    workouts: s.workouts.map((w) => ({
      ...w,
      exercises: w.exercises.map((e) => ({ ...e, sets: sets(e.sets) })),
    })),
    sessions: s.sessions.map((x) => ({ ...x, exercises: x.exercises.map(sessionEx) })),
    active: s.active ? { ...s.active, exercises: s.active.exercises.map(sessionEx) } : null,
  }
}

export function createMiscSlice(set: SetStore): MiscActions {
  return {
    upsertSupplement: (sup) => {
      set((s) => ({
        supplements: s.supplements.some((x) => x.id === sup.id)
          ? s.supplements.map((x) => (x.id === sup.id ? sup : x))
          : [...s.supplements, sup],
      }))
    },
    deleteSupplement: (id) => {
      set((s) => ({ supplements: s.supplements.filter((x) => x.id !== id) }))
    },
    toggleIntake: (supplementId, day = dateKey()) => {
      set((s) => {
        const list = s.intake[day] ?? []
        const next = list.includes(supplementId)
          ? list.filter((x) => x !== supplementId)
          : [...list, supplementId]

        return { intake: { ...s.intake, [day]: next } }
      })
    },
    markTaken: (supplementId, day = dateKey()) => {
      set((s) => {
        const list = s.intake[day] ?? []

        if (list.includes(supplementId)) {
          return {}
        }

        return { intake: { ...s.intake, [day]: [...list, supplementId] } }
      })
    },

    updateSettings: (patch) => {
      set((s) => ({ settings: { ...s.settings, ...patch } }))
    },
    setUnit: (unit) => {
      set((s) => (s.settings.unit === unit ? {} : convertAllWeights(s, unit)))
    },
    addCustomExercise: (ex) => {
      const id = `custom_${uid()}`

      set((s) => ({
        customExercises: [...s.customExercises, { ...ex, id, custom: true, frames: 0 }],
      }))

      return id
    },
    deleteCustomExercise: (id) => {
      set((s) => ({ customExercises: s.customExercises.filter((e) => e.id !== id) }))
    },
    toggleFavorite: (id) => {
      set((s) => ({
        favorites: s.favorites.includes(id)
          ? s.favorites.filter((x) => x !== id)
          : [...s.favorites, id],
      }))
    },
    resetAll: () => {
      set({ ...initialState })
    },
  }
}
