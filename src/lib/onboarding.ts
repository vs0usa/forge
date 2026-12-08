import type { Messages } from "@/i18n/core"
import type { SetTarget, Supplement, Workout, WorkoutExercise } from "./types"
import { uid, WEEK_ORDER } from "./format"

/** How the user starts on the "Program" step of the onboarding. */
export type ProgramChoice = "own" | "ppl" | "upperLower" | "fullBody" | "later"

export type TemplateId = Exclude<ProgramChoice, "own" | "later">

export const TEMPLATE_IDS: readonly TemplateId[] = ["ppl", "upperLower", "fullBody"]

type Line = readonly [exerciseId: string, sets: number, reps: number, rest: number | null]
type TemplateWorkout = {
  key: keyof Messages["onboarding"]["workoutNames"]
  color: string
  lines: readonly Line[]
}

// Rest `null` = the user's default rest. Loads start at 0: the user sets their own during the first session.
const TEMPLATES: Record<TemplateId, readonly TemplateWorkout[]> = {
  ppl: [
    {
      key: "push",
      color: "#C6F432",
      lines: [
        ["Barbell_Bench_Press_-_Medium_Grip", 4, 8, 120],
        ["Incline_Dumbbell_Press", 3, 10, null],
        ["Dumbbell_Shoulder_Press", 3, 10, null],
        ["Side_Lateral_Raise", 3, 15, 60],
        ["Triceps_Pushdown_-_Rope_Attachment", 3, 12, 60],
      ],
    },
    {
      key: "pull",
      color: "#5AA9FF",
      lines: [
        ["Pullups", 4, 8, 120],
        ["Bent_Over_Barbell_Row", 3, 10, null],
        ["Seated_Cable_Rows", 3, 12, null],
        ["Face_Pull", 3, 15, 60],
        ["Hammer_Curls", 3, 12, 60],
      ],
    },
    {
      key: "legs",
      color: "#FF7A59",
      lines: [
        ["Barbell_Squat", 4, 8, 150],
        ["Romanian_Deadlift", 3, 10, 120],
        ["Leg_Press", 3, 12, null],
        ["Lying_Leg_Curls", 3, 12, 60],
        ["Standing_Calf_Raises", 4, 15, 45],
      ],
    },
  ],
  upperLower: [
    {
      key: "upper",
      color: "#5AA9FF",
      lines: [
        ["Barbell_Bench_Press_-_Medium_Grip", 4, 8, 120],
        ["Bent_Over_Barbell_Row", 4, 8, 120],
        ["Seated_Dumbbell_Press", 3, 10, null],
        ["Wide-Grip_Lat_Pulldown", 3, 10, null],
        ["Barbell_Curl", 3, 12, 60],
        ["Triceps_Pushdown_-_Rope_Attachment", 3, 12, 60],
      ],
    },
    {
      key: "lower",
      color: "#FF7A59",
      lines: [
        ["Barbell_Squat", 4, 8, 150],
        ["Romanian_Deadlift", 3, 10, 120],
        ["Leg_Press", 3, 12, null],
        ["Lying_Leg_Curls", 3, 12, 60],
        ["Seated_Calf_Raise", 4, 15, 45],
      ],
    },
  ],
  fullBody: [
    {
      key: "fullBody",
      color: "#C6F432",
      lines: [
        ["Barbell_Squat", 3, 8, 150],
        ["Dumbbell_Bench_Press", 3, 10, null],
        ["One-Arm_Dumbbell_Row", 3, 10, null],
        ["Standing_Military_Press", 3, 8, null],
        ["Romanian_Deadlift", 3, 10, 120],
        ["Plank", 3, 45, 30],
      ],
    },
  ],
}

/** Days suggested for each choice (JS weekdays, 0 = Sunday). */
export const SUGGESTED_DAYS: Record<ProgramChoice, readonly number[]> = {
  own: [1, 3, 5],
  ppl: [1, 3, 5],
  upperLower: [1, 2, 4, 5],
  fullBody: [1, 3, 5],
  later: [],
}

/** Exercise ids of a template, per workout (for the preview and the tests). */
export function templateExercises(id: TemplateId): string[][] {
  return TEMPLATES[id].map((w) => w.lines.map(([exerciseId]) => exerciseId))
}

export function templateWorkoutNames(
  id: TemplateId,
  names: Messages["onboarding"]["workoutNames"],
) {
  return TEMPLATES[id].map((w) => names[w.key])
}

function line([exerciseId, sets, reps, rest]: Line, defaultRest: number): WorkoutExercise {
  // the plank is held for `reps` seconds
  const timed = exerciseId === "Plank"
  const target: SetTarget = timed ? { duration: reps } : { reps, weight: 0 }

  return {
    uid: uid(),
    exerciseId,
    mode: timed ? "time" : "reps",
    rest: rest ?? defaultRest,
    sets: Array.from({ length: sets }, () => ({ ...target })),
  }
}

/** The workouts of a template, named in the current language (then they are the user's data). */
export function buildTemplate(
  id: TemplateId,
  defaultRest: number,
  names: Messages["onboarding"]["workoutNames"],
): Workout[] {
  const now = Date.now()

  return TEMPLATES[id].map((w) => ({
    id: uid(),
    name: names[w.key],
    color: w.color,
    exercises: w.lines.map((l) => line(l, defaultRest)),
    createdAt: now,
    updatedAt: now,
  }))
}

/** Training days get the workouts in turn (Monday first); every other day is a rest day. */
export function planSchedule(
  workoutIds: readonly string[],
  days: readonly number[],
): Record<string, string | null> {
  const schedule: Record<string, string | null> = {}
  let i = 0

  for (const day of WEEK_ORDER) {
    const trains = days.includes(day) && workoutIds.length > 0

    schedule[String(day)] = trains ? (workoutIds[i % workoutIds.length] ?? null) : null

    if (trains) {
      i += 1
    }
  }

  return schedule
}

export type SupplementKey = keyof Messages["onboarding"]["supplements"]

const SUPPLEMENTS: Record<SupplementKey, { time: string; color: string }> = {
  creatine: { time: "09:00", color: "#C6F432" },
  whey: { time: "17:00", color: "#5AA9FF" },
  vitaminD: { time: "09:00", color: "#FFB547" },
  omega3: { time: "12:30", color: "#4DD9E8" },
  magnesium: { time: "21:30", color: "#B57BFF" },
}

export const SUPPLEMENT_KEYS: readonly SupplementKey[] = [
  "creatine",
  "whey",
  "vitaminD",
  "omega3",
  "magnesium",
]

/** Daily reminders for the supplements picked during the onboarding. */
export function buildSupplements(
  keys: readonly SupplementKey[],
  labels: Messages["onboarding"]["supplements"],
): Supplement[] {
  return keys.map((key) => ({
    id: uid(),
    name: labels[key].name,
    dose: labels[key].dose,
    times: [SUPPLEMENTS[key].time],
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    color: SUPPLEMENTS[key].color,
  }))
}
