import type { State, Store } from "./types"
import { isRecord } from "../guards"

/** Set when the persisted state could not be read (corrupt storage): the app starts fresh instead of hanging. */
export const hydration = { failed: false, listeners: new Set<() => void>() }

function itemOf(list: unknown, index: unknown): unknown {
  if (!Array.isArray(list) || typeof index !== "number") {
    return undefined
  }

  const items: readonly unknown[] = list

  return items[index]
}

/** v1 stored the running timed set by exercise index, v2 by exercise uid. Mutates `persisted`. */
function migrateTimedSetToV2(persisted: unknown): void {
  if (!isRecord(persisted) || !isRecord(persisted.active)) {
    return
  }

  const { active } = persisted
  const t = active.timedSet

  if (!isRecord(t)) {
    return
  }

  const ex = itemOf(active.exercises, t.exIndex)

  active.timedSet = isRecord(ex)
    ? { exUid: ex.uid, setIndex: t.setIndex, endsAt: t.endsAt, total: t.total }
    : null
}

/**
 * v3 replaced the example program created on first launch (`seeded`) with the onboarding (`onboarded`).
 * An install that already had its program keeps it and skips the onboarding. Mutates `persisted`.
 */
function migrateSeededToV3(persisted: unknown): void {
  if (!isRecord(persisted)) {
    return
  }

  persisted.onboarded = persisted.seeded === true
  delete persisted.seeded
}

export function migrateState(persisted: unknown, version: number): unknown {
  if (version < 2) {
    migrateTimedSetToV2(persisted)
  }

  if (version < 3) {
    migrateSeededToV3(persisted)
  }

  return persisted
}

/** Deep-merges settings so settings added in later versions get their defaults. */
export function mergeState(persisted: unknown, current: Store): Store {
  const p = (persisted ?? {}) as Partial<State>

  return {
    ...current,
    ...p,
    settings: {
      ...current.settings,
      ...p.settings,
      workoutReminder: {
        ...current.settings.workoutReminder,
        ...p.settings?.workoutReminder,
      },
    },
  }
}

export function onRehydrated(_state: Store | undefined, error: unknown): void {
  // zustand passes `undefined` on success and the caught exception on failure.
  const failed = Boolean(error)

  if (!failed) {
    return
  }

  // oxlint-disable-next-line no-console -- corrupt storage must be visible in device logs
  console.warn("[forge] could not restore saved data", error)
  hydration.failed = true

  for (const l of hydration.listeners) {
    l()
  }
}
