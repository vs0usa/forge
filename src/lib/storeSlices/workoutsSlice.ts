import { getLocales } from "expo-localization"
import { messagesFor, resolveLocale } from "@/i18n/core"
import { workoutColors } from "@/theme"
import type { Workout, WorkoutExercise } from "../types"
import type { GetStore, SetStore, WorkoutActions } from "./types"
import { uid } from "../format"
import { itemAt } from "../guards"
import { planSchedule } from "../onboarding"
import { makeWorkoutExercise } from "./factories"

function cloneWorkoutExercise(e: WorkoutExercise): WorkoutExercise {
  return { ...e, uid: uid(), sets: e.sets.map((x) => ({ ...x })) }
}

function reorderExercises(w: Workout, exUids: readonly string[]): Workout {
  const rank = new Map(exUids.map((u, i) => [u, i]))
  const list = [...w.exercises]

  list.sort((a, b) => (rank.get(a.uid) ?? list.length) - (rank.get(b.uid) ?? list.length))

  return { ...w, exercises: list }
}

/** Messages in the current language, for names created by the store (outside React). */
function messages(get: GetStore) {
  return messagesFor(resolveLocale(get().settings.language, itemAt(getLocales(), 0)?.languageCode))
}

export function createWorkoutsSlice(set: SetStore, get: GetStore): WorkoutActions {
  const mapWorkout = (id: string, fn: (w: Workout) => Workout) => {
    set((s) => ({
      workouts: s.workouts.map((w) => (w.id === id ? { ...fn(w), updatedAt: Date.now() } : w)),
    }))
  }

  return {
    finishOnboarding: ({ workouts, trainingDays, supplements }) => {
      set((s) => {
        const all = [...s.workouts, ...workouts]

        return {
          workouts: all,
          schedule: planSchedule(
            all.map((x) => x.id),
            trainingDays,
          ),
          supplements: [...s.supplements, ...supplements],
          onboarded: true,
        }
      })
    },

    createWorkout: () => {
      const id = uid()
      const now = Date.now()
      const color = workoutColors[get().workouts.length % workoutColors.length]

      set((s) => ({
        workouts: [
          ...s.workouts,
          { id, name: "", color, exercises: [], createdAt: now, updatedAt: now },
        ],
      }))

      return id
    },
    updateWorkout: (id, patch) => {
      mapWorkout(id, (w) => ({ ...w, ...patch }))
    },
    deleteWorkout: (id) => {
      set((s) => ({
        workouts: s.workouts.filter((w) => w.id !== id),
        schedule: Object.fromEntries(
          Object.entries(s.schedule).map(([d, w]) => [d, w === id ? null : w]),
        ),
      }))
    },
    duplicateWorkout: (id) => {
      const w = get().workouts.find((x) => x.id === id)

      if (!w) {
        return null
      }

      const copy: Workout = {
        ...w,
        id: uid(),
        name: messages(get).workouts.copyName(w.name),
        exercises: w.exercises.map(cloneWorkoutExercise),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      set((s) => ({ workouts: [...s.workouts, copy] }))

      return copy.id
    },
    addExercisesToWorkout: (workoutId, ids) => {
      const { customExercises, settings } = get()

      mapWorkout(workoutId, (w) => ({
        ...w,
        exercises: [
          ...w.exercises,
          ...ids.map((id) => makeWorkoutExercise(id, customExercises, settings.defaultRest)),
        ],
      }))
    },
    updateWorkoutExercise: (workoutId, exUid, patch) => {
      mapWorkout(workoutId, (w) => ({
        ...w,
        exercises: w.exercises.map((e) => (e.uid === exUid ? { ...e, ...patch } : e)),
      }))
    },
    removeWorkoutExercise: (workoutId, exUid) => {
      mapWorkout(workoutId, (w) => ({
        ...w,
        exercises: w.exercises.filter((e) => e.uid !== exUid),
      }))
    },
    reorderWorkoutExercises: (workoutId, exUids) => {
      mapWorkout(workoutId, (w) => reorderExercises(w, exUids))
    },
    setScheduleDay: (day, workoutId) => {
      set((s) => ({ schedule: { ...s.schedule, [String(day)]: workoutId } }))
    },
  }
}
