import { getT } from "@/i18n"
import { workoutColors } from "@/theme"
import type { ActiveSession, Session, SessionExercise, SetLog } from "../types"
import type { GetStore, SessionActions, SetStore } from "./types"
import { uid } from "../format"
import { isNonEmpty, itemAt } from "../guards"
import { makeWorkoutExercise, toSessionExercise } from "./factories"

/** A new set copies the last one, or starts from the mode's default. */
function nextSetLog(e: SessionExercise): SetLog {
  const last = e.sets.at(-1)

  if (last) {
    return { reps: last.reps, weight: last.weight, duration: last.duration, done: false }
  }

  return e.mode === "time" ? { duration: 30, done: false } : { reps: 10, weight: 0, done: false }
}

function removeSetFrom(a: ActiveSession, exIndex: number, setIndex: number): ActiveSession {
  const ex = itemAt(a.exercises, exIndex)

  if (!ex) {
    return a
  }

  let timedSet = a.timedSet

  if (timedSet && timedSet.exUid === ex.uid) {
    if (timedSet.setIndex === setIndex) {
      timedSet = null
    } else if (timedSet.setIndex > setIndex) {
      timedSet = { ...timedSet, setIndex: timedSet.setIndex - 1 }
    }
  }

  return {
    ...a,
    timedSet,
    exercises: a.exercises.map((e, i) =>
      i === exIndex ? { ...e, sets: e.sets.filter((_, j) => j !== setIndex) } : e,
    ),
  }
}

function removeExerciseFrom(a: ActiveSession, exIndex: number): ActiveSession {
  const removed = itemAt(a.exercises, exIndex)

  if (!removed) {
    return a
  }

  const exercises = a.exercises.filter((_, i) => i !== exIndex)
  const current = exIndex < a.currentIndex ? a.currentIndex - 1 : a.currentIndex

  return {
    ...a,
    exercises,
    timedSet: a.timedSet?.exUid === removed.uid ? null : a.timedSet,
    currentIndex: Math.min(current, Math.max(0, exercises.length - 1)),
  }
}

function withDoneSetsOnly(e: SessionExercise): SessionExercise {
  return { ...e, sets: e.sets.filter((s) => s.done) }
}

export function createSessionSlice(set: SetStore, get: GetStore): SessionActions {
  const mapActive = (fn: (a: ActiveSession) => ActiveSession) => {
    set((s) => (s.active ? { active: fn(s.active) } : {}))
  }
  const mapActiveExercise = (exIndex: number, fn: (e: SessionExercise) => SessionExercise) => {
    mapActive((a) => ({
      ...a,
      exercises: a.exercises.map((e, i) => (i === exIndex ? fn(e) : e)),
    }))
  }

  return {
    startSession: (workoutId) => {
      const w = isNonEmpty(workoutId) ? get().workouts.find((x) => x.id === workoutId) : undefined
      const t = getT()

      set({
        active: {
          id: uid(),
          workoutId: w?.id,
          workoutName: w ? w.name.trim() || t.session.unnamedWorkout : t.session.freeWorkout,
          color: w?.color ?? workoutColors[0],
          startedAt: Date.now(),
          exercises: w ? w.exercises.map((e) => toSessionExercise(e, get().customExercises)) : [],
          currentIndex: 0,
          restEndsAt: null,
          restTotal: 0,
          restNotificationId: null,
          timedSet: null,
        },
      })
    },
    patchActive: (patch) => {
      mapActive((a) => ({ ...a, ...patch }))
    },
    updateSet: (exIndex, setIndex, patch) => {
      mapActiveExercise(exIndex, (e) => ({
        ...e,
        sets: e.sets.map((s, i) => (i === setIndex ? { ...s, ...patch } : s)),
      }))
    },
    addSet: (exIndex) => {
      mapActiveExercise(exIndex, (e) => ({ ...e, sets: [...e.sets, nextSetLog(e)] }))
    },
    removeSet: (exIndex, setIndex) => {
      mapActive((a) => removeSetFrom(a, exIndex, setIndex))
    },
    addExercisesToSession: (ids) => {
      const { customExercises, settings } = get()
      const added = ids.map((id) =>
        toSessionExercise(
          makeWorkoutExercise(id, customExercises, settings.defaultRest),
          customExercises,
        ),
      )

      mapActive((a) => ({ ...a, exercises: [...a.exercises, ...added] }))
    },
    removeSessionExercise: (exIndex) => {
      mapActive((a) => removeExerciseFrom(a, exIndex))
    },
    finishSession: (note) => {
      const a = get().active

      if (!a) {
        return null
      }

      const session: Session = {
        id: a.id,
        workoutId: a.workoutId,
        workoutName: a.workoutName,
        color: a.color,
        startedAt: a.startedAt,
        endedAt: Date.now(),
        note,
        exercises: a.exercises.map(withDoneSetsOnly).filter((e) => e.sets.length > 0),
      }

      set((s) => ({ sessions: [session, ...s.sessions], active: null }))

      return session.id
    },
    discardSession: () => {
      set({ active: null })
    },
    deleteSession: (id) => {
      set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) }))
    },
  }
}
