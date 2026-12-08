import type { LanguageSetting } from "@/i18n/core"

export type TrackMode = "reps" | "time"

export type Exercise = {
  id: string
  name: string
  level: "beginner" | "intermediate" | "expert"
  equipment: string
  category: string
  primary: string[]
  secondary: string[]
  instructions: string[]
  /** Number of frames available remotely (0 for custom exercises). */
  frames: number
  custom?: boolean
}

/** Target for one set as planned in a workout. */
export type SetTarget = {
  reps?: number
  weight?: number
  /** Seconds, for time-based exercises. */
  duration?: number
}

export type WorkoutExercise = {
  uid: string
  exerciseId: string
  mode: TrackMode
  sets: SetTarget[]
  /** Rest in seconds between sets. */
  rest: number
  notes?: string
}

export type Workout = {
  id: string
  name: string
  color: string
  notes?: string
  exercises: WorkoutExercise[]
  createdAt: number
  updatedAt: number
}

export type SetLog = {
  reps?: number
  weight?: number
  duration?: number
  done: boolean
  doneAt?: number
}

export type SessionExercise = {
  uid: string
  exerciseId: string
  /** Name snapshot, so history stays readable if a custom exercise is deleted. */
  name?: string
  mode: TrackMode
  rest: number
  notes?: string
  targets: SetTarget[]
  sets: SetLog[]
}

export type Session = {
  id: string
  workoutId?: string
  workoutName: string
  color: string
  startedAt: number
  endedAt?: number
  exercises: SessionExercise[]
  note?: string
}

export type ActiveSession = {
  currentIndex: number
  /** Timestamp (ms) at which the current rest ends. */
  restEndsAt: number | null
  restTotal: number
  restNotificationId?: string | null
  /** Running timed set: which exercise (by uid) / set and when it ends. */
  timedSet: {
    exUid: string
    setIndex: number
    endsAt: number
    total: number
    notificationId?: string | null
  } | null
} & Session

export type Supplement = {
  id: string
  name: string
  dose: string
  /** 'HH:MM' */
  times: string[]
  /** JS weekdays, 0 = Sunday. */
  days: number[]
  enabled: boolean
  color: string
}

export type Settings = {
  unit: "kg" | "lb"
  defaultRest: number
  sound: boolean
  vibrate: boolean
  countdownBeeps: boolean
  workoutReminder: { enabled: boolean; time: string }
  /** UI language; "system" follows the device. */
  language: LanguageSetting
}
