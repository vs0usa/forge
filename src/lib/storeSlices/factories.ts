import type { Exercise, SessionExercise, SetTarget, WorkoutExercise } from "../types"
import { defaultMode, findExercise } from "../exercises"
import { uid } from "../format"

export function makeWorkoutExercise(
  exerciseId: string,
  custom: Exercise[],
  defaultRest: number,
): WorkoutExercise {
  const ex = findExercise(exerciseId, custom)
  const mode = defaultMode(ex)
  const set: SetTarget = mode === "time" ? { duration: 30 } : { reps: 10, weight: 0 }

  return {
    uid: uid(),
    exerciseId,
    mode,
    rest: mode === "time" ? 30 : defaultRest,
    sets: [set, { ...set }, { ...set }],
  }
}

export function toSessionExercise(we: WorkoutExercise, custom: Exercise[]): SessionExercise {
  return {
    uid: uid(),
    exerciseId: we.exerciseId,
    name: findExercise(we.exerciseId, custom)?.name,
    mode: we.mode,
    rest: we.rest,
    notes: we.notes,
    targets: we.sets.map((s) => ({ ...s })),
    sets: we.sets.map((s) => ({
      reps: s.reps,
      weight: s.weight,
      duration: s.duration,
      done: false,
    })),
  }
}
