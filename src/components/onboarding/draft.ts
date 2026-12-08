import type { ProgramChoice, SupplementKey } from "@/lib/onboarding"

/** Choices made during the onboarding, applied when it ends (settings are saved as they change). */
export type Draft = {
  program: ProgramChoice
  /** Workout being built with "Build my own" (created in the store when exercises are first added). */
  ownId: string | null
  ownName: string
  /** JS weekdays, 0 = Sunday. */
  days: number[]
  supplements: SupplementKey[]
}
