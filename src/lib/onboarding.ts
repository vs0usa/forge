import type { Messages } from "@/i18n/core"
import type { Supplement, Workout } from "./types"
import { uid, WEEK_ORDER } from "./format"

/** What the user planned for one weekday during the onboarding. */
export type DayPlan = { kind: "rest" } | { kind: "workout"; workoutId: string }

/** JS weekday (0 = Sunday) -> its plan; a missing day is not planned yet. */
export type WeekPlan = Partial<Record<number, DayPlan>>

type WorkoutContent = Pick<Workout, "id" | "exercises">

/** A day is planned once it is a rest day, or a workout with at least one exercise. */
export function isDayPlanned(plan: DayPlan | undefined, workouts: readonly WorkoutContent[]) {
  if (plan === undefined) {
    return false
  }

  if (plan.kind === "rest") {
    return true
  }

  return workouts.some((w) => w.id === plan.workoutId && w.exercises.length > 0)
}

/** Days of the week still to plan, Monday first. */
export function daysToPlan(week: WeekPlan, workouts: readonly WorkoutContent[]): number[] {
  return WEEK_ORDER.filter((d) => !isDayPlanned(week[d], workouts))
}

/** The store's week schedule: each day's workout, or null on a rest day. */
export function weekSchedule(week: WeekPlan): Record<string, string | null> {
  return Object.fromEntries(
    WEEK_ORDER.map((d) => {
      const plan = week[d]

      return [String(d), plan?.kind === "workout" ? plan.workoutId : null]
    }),
  )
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
