import type {
  ActiveSession,
  Exercise,
  Session,
  SetLog,
  Settings,
  Supplement,
  Workout,
  WorkoutExercise,
} from "../types"

export type State = {
  /** False until the first-launch setup is done (or after a reset). */
  onboarded: boolean
  workouts: Workout[]
  /** Keys '0'..'6' (JS weekday, 0 = Sunday) -> workout id. */
  schedule: Record<string, string | null>
  sessions: Session[]
  active: ActiveSession | null
  supplements: Supplement[]
  /** dateKey -> supplement ids taken that day. */
  intake: Record<string, string[]>
  settings: Settings
  customExercises: Exercise[]
  favorites: string[]
}

export type WorkoutActions = {
  /** Ends the first-launch setup (its workouts are already in the store): plans the week, adds the supplements. */
  finishOnboarding: (setup: {
    schedule: Record<string, string | null>
    supplements: Supplement[]
  }) => void
  createWorkout: () => string
  updateWorkout: (id: string, patch: Partial<Omit<Workout, "id">>) => void
  deleteWorkout: (id: string) => void
  duplicateWorkout: (id: string) => string | null
  addExercisesToWorkout: (workoutId: string, exerciseIds: string[]) => void
  updateWorkoutExercise: (workoutId: string, exUid: string, patch: Partial<WorkoutExercise>) => void
  removeWorkoutExercise: (workoutId: string, exUid: string) => void
  /** Puts the workout's exercises in the order of `exUids` (unknown uids are ignored, missing ones keep their place at the end). */
  reorderWorkoutExercises: (workoutId: string, exUids: string[]) => void
  setScheduleDay: (day: number, workoutId: string | null) => void
}

export type SessionActions = {
  startSession: (workoutId: string | null) => void
  patchActive: (patch: Partial<ActiveSession>) => void
  updateSet: (exIndex: number, setIndex: number, patch: Partial<SetLog>) => void
  addSet: (exIndex: number) => void
  removeSet: (exIndex: number, setIndex: number) => void
  addExercisesToSession: (exerciseIds: string[]) => void
  removeSessionExercise: (exIndex: number) => void
  finishSession: (note?: string) => string | null
  discardSession: () => void
  deleteSession: (id: string) => void
}

export type MiscActions = {
  // supplements
  upsertSupplement: (s: Supplement) => void
  deleteSupplement: (id: string) => void
  toggleIntake: (supplementId: string, day?: string) => void
  markTaken: (supplementId: string, day?: string) => void
  // settings, custom exercises, favorites
  updateSettings: (patch: Partial<Settings>) => void
  /** Switches kg <-> lb and converts every stored weight. */
  setUnit: (unit: Settings["unit"]) => void
  addCustomExercise: (ex: Omit<Exercise, "id" | "custom" | "frames">) => string
  deleteCustomExercise: (id: string) => void
  toggleFavorite: (exerciseId: string) => void
  resetAll: () => void
}

type Actions = WorkoutActions & SessionActions & MiscActions

export type Store = State & Actions

/** zustand's `set` / `get`, as shared by every slice (`persist` types `set`'s result as `unknown`). */
export type SetStore = (partial: Partial<Store> | ((s: Store) => Partial<Store>)) => unknown

export type GetStore = () => Store

export const initialState: State = {
  onboarded: false,
  workouts: [],
  schedule: {},
  sessions: [],
  active: null,
  supplements: [],
  intake: {},
  settings: {
    unit: "kg",
    defaultRest: 90,
    sound: true,
    vibrate: true,
    countdownBeeps: true,
    workoutReminder: { enabled: true, time: "18:00" },
    language: "system",
  },
  customExercises: [],
  favorites: [],
}
