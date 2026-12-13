import type { SupplementKey, WeekPlan } from "@/lib/onboarding"

/**
 * Choices made during the onboarding, applied when it ends (settings are saved as they change).
 * A day's workout lives in the store from the moment the day is set to "Workout", so the exercise picker can fill it.
 */
export type Draft = {
  week: WeekPlan
  supplements: SupplementKey[]
}
