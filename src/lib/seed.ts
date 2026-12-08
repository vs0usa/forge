import type { Messages } from "@/i18n/core"
import type { State } from "./storeSlices/types"
import type { SetTarget, Supplement, Workout, WorkoutExercise } from "./types"
import { uid } from "./format"

const reps = (n: number, sets: number, weight = 0): SetTarget[] =>
  Array.from({ length: sets }, () => ({ reps: n, weight }))
const secs = (n: number, sets: number): SetTarget[] =>
  Array.from({ length: sets }, () => ({ duration: n }))

function ex(
  exerciseId: string,
  sets: SetTarget[],
  rest: number,
  mode: "reps" | "time" = "reps",
): WorkoutExercise {
  return { uid: uid(), exerciseId, mode, sets, rest }
}

function workout(
  name: string,
  color: string,
  exercises: WorkoutExercise[],
  notes?: string,
): Workout {
  const now = Date.now()

  return { id: uid(), name, color, notes, exercises, createdAt: now, updatedAt: now }
}

/** Example program so the app is usable on first launch. Everything is editable/deletable. */
export function buildSeed(defaultRest: number, s: Messages["seed"]): Partial<State> {
  const r = defaultRest
  const push = workout(
    s.push,
    "#C6F432",
    [
      ex("Barbell_Bench_Press_-_Medium_Grip", reps(8, 4, 60), 120),
      ex("Incline_Dumbbell_Press", reps(10, 3, 22), r),
      ex("Dumbbell_Shoulder_Press", reps(10, 3, 18), r),
      ex("Side_Lateral_Raise", reps(15, 3, 8), 60),
      ex("Triceps_Pushdown_-_Rope_Attachment", reps(12, 3, 25), 60),
    ],
    s.pushNotes,
  )
  const pull = workout(
    s.pull,
    "#5AA9FF",
    [
      ex("Pullups", reps(8, 4), 120),
      ex("Bent_Over_Barbell_Row", reps(10, 3, 50), r),
      ex("Seated_Cable_Rows", reps(12, 3, 45), r),
      ex("Face_Pull", reps(15, 3, 20), 60),
      ex("Hammer_Curls", reps(12, 3, 14), 60),
    ],
    s.pullNotes,
  )
  const legs = workout(
    s.legs,
    "#FF7A59",
    [
      ex("Barbell_Squat", reps(8, 4, 70), 150),
      ex("Romanian_Deadlift", reps(10, 3, 60), 120),
      ex("Leg_Press", reps(12, 3, 120), r),
      ex("Lying_Leg_Curls", reps(12, 3, 35), 60),
      ex("Standing_Calf_Raises", reps(15, 4, 40), 45),
    ],
    s.legsNotes,
  )
  const abs = workout(
    s.abs,
    "#B57BFF",
    [
      ex("Plank", secs(45, 3), 20, "time"),
      ex("Crunch_-_Hands_Overhead", reps(20, 3), 30),
      ex("Mountain_Climbers", secs(30, 3), 20, "time"),
    ],
    s.absNotes,
  )
  const supplements: Supplement[] = [
    {
      id: uid(),
      name: s.whey,
      dose: "30 g",
      times: ["17:00"],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      color: "#5AA9FF",
    },
    {
      id: uid(),
      name: s.creatine,
      dose: "5 g",
      times: ["09:00"],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      color: "#C6F432",
    },
  ]

  return {
    workouts: [push, pull, legs, abs],
    // 0 = Sunday ... 6 = Saturday
    schedule: {
      "1": push.id,
      "2": pull.id,
      "3": legs.id,
      "4": null,
      "5": push.id,
      "6": abs.id,
      "0": null,
    },
    supplements,
  }
}
