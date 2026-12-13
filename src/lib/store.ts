import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { State, Store } from "./storeSlices/types"
import type { Exercise, Session, SetLog, Workout } from "./types"
import { findExercise } from "./exercises"
import { isNonEmpty } from "./guards"
import { createKvStorage } from "./persistStorage"
import { createMiscSlice } from "./storeSlices/miscSlice"
import { hydration, mergeState, migrateState, onRehydrated } from "./storeSlices/persistence"
import { createSessionSlice } from "./storeSlices/sessionSlice"
import { initialState } from "./storeSlices/types"
import { createWorkoutsSlice } from "./storeSlices/workoutsSlice"

export type { State } from "./storeSlices/types"

export { hydration }

// The persisted payload is typed `unknown`: `migrate` / `merge` narrow whatever an older version stored.
export const useStore = create<Store>()(
  persist<Store, [], [], unknown>(
    (set, get) => ({
      ...initialState,
      ...createWorkoutsSlice(set, get),
      ...createSessionSlice(set, get),
      ...createMiscSlice(set),
    }),
    {
      name: "forge-state",
      version: 3,
      // synchronous read: hydrated before the first render; writes are coalesced
      storage: createKvStorage(),
      migrate: migrateState,
      merge: mergeState,
      onRehydrateStorage: () => onRehydrated,
    },
  ),
)

/** Resolves an exercise id including the user's custom exercises. */
export function useExercise(id: string | undefined): Exercise | undefined {
  const custom = useStore((s) => s.customExercises)

  return isNonEmpty(id) ? findExercise(id, custom) : undefined
}

export function todayWorkout(
  state: Pick<State, "schedule" | "workouts">,
  date = new Date(),
): Workout | undefined {
  const id = state.schedule[String(date.getDay())]

  return isNonEmpty(id) ? state.workouts.find((w) => w.id === id) : undefined
}

export function sessionStats(s: Pick<Session, "exercises" | "startedAt" | "endedAt">) {
  let sets = 0
  let reps = 0
  let volume = 0

  for (const e of s.exercises) {
    for (const x of e.sets) {
      if (!x.done) {
        continue
      }

      sets += 1
      reps += x.reps ?? 0
      volume += (x.reps ?? 0) * (x.weight ?? 0)
    }
  }

  const duration = Math.round(((s.endedAt ?? Date.now()) - s.startedAt) / 1000)

  return { sets, reps, volume, duration }
}

export function estimateWorkoutMinutes(w: Workout): number {
  let seconds = 0

  for (const e of w.exercises) {
    for (const s of e.sets) {
      seconds += (e.mode === "time" ? (s.duration ?? 30) : (s.reps ?? 10) * 3.5) + e.rest
    }
  }

  return seconds === 0 ? 0 : Math.max(1, Math.round(seconds / 60))
}

/** Best set and last performance for an exercise across history. */
export function exerciseHistory(sessions: Session[], exerciseId: string) {
  let bestWeight = 0
  let bestReps = 0
  let bestDuration = 0
  let last: { date: number; sets: SetLog[] } | null = null
  const points: Array<{ date: number; weight: number }> = []

  for (const s of sessions) {
    for (const e of s.exercises) {
      if (e.exerciseId !== exerciseId) {
        continue
      }

      if (!last || s.startedAt > last.date) {
        last = { date: s.startedAt, sets: e.sets }
      }

      let top = 0

      for (const x of e.sets) {
        bestWeight = Math.max(bestWeight, x.weight ?? 0)
        bestReps = Math.max(bestReps, x.reps ?? 0)
        bestDuration = Math.max(bestDuration, x.duration ?? 0)
        top = Math.max(top, x.weight ?? 0)
      }

      points.push({ date: s.startedAt, weight: top })
    }
  }

  points.sort((a, b) => a.date - b.date)

  return { bestWeight, bestReps, bestDuration, last, points }
}
