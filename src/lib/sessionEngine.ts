/**
 * Rest timer / timed-set engine for the active session. Store logic outside React,
 * timestamp-based so it stays correct when the app goes to background.
 *
 * - `useSessionTicker()` is mounted once in the root layout: timers end (sound, next rest,
 *   "all done" prompt) whatever screen is open.
 * - Scheduled notifications are cancelled in one place: a store subscription that notices
 *   when a running timer disappears before its end.
 */
import { useEffect } from "react"
import { AppState } from "react-native"
import { currentLocale, getT } from "@/i18n"
import { messagesFor, type Locale } from "@/i18n/core"
import type { Exercise, SessionExercise, SetLog } from "./types"
import { exerciseLabel, findExercise } from "./exercises"
import { countdownTick, tap, timerDone } from "./feedback"
import { isNonEmpty, isNonZero, itemAt, nonZero } from "./guards"
import { cancelNotification, cancelTimerNotifications, scheduleTimerEnd } from "./notifications"
import { nextPending } from "./sessionLogic"
import { useStore } from "./store"

const get = () => useStore.getState()

/** Display name of a session exercise. Components pass `locale` (from `useLocale()`); elsewhere it defaults to the current language. */
export function exerciseName(
  e: Pick<SessionExercise, "exerciseId" | "name"> | undefined,
  custom: Exercise[],
  locale: Locale = currentLocale(),
): string {
  const t = messagesFor(locale)

  if (!e) {
    return t.session.exercise
  }

  const ex = findExercise(e.exerciseId, custom)

  return ex ? exerciseLabel(ex, locale) : (e.name ?? t.session.deletedExercise)
}

// ---- events ---------------------------------------------------------------

export type EngineEvent = "rest-ended" | "all-done"

const listeners = new Set<(e: EngineEvent) => void>()

export function onEngineEvent(l: (e: EngineEvent) => void): () => void {
  listeners.add(l)

  return () => {
    listeners.delete(l)
  }
}

const emit = (e: EngineEvent) => {
  for (const l of listeners) {
    l(e)
  }
}

// ---- notification bookkeeping ----------------------------------------------

useStore.subscribe((s, prev) => {
  const a = s.active
  const p = prev.active

  if (a === p || !p) {
    return
  }

  const now = Date.now()

  // A timer that is removed/replaced before its end: its notification must not fire.
  if (
    isNonEmpty(p.restNotificationId) &&
    p.restNotificationId !== a?.restNotificationId &&
    (p.restEndsAt ?? 0) > now
  ) {
    void cancelNotification(p.restNotificationId)
  }

  const pt = p.timedSet

  if (
    isNonEmpty(pt?.notificationId) &&
    pt.notificationId !== a?.timedSet?.notificationId &&
    pt.endsAt > now
  ) {
    void cancelNotification(pt.notificationId)
  }

  // Session discarded / finished / replaced: sweep anything still pending (ids not yet stored).
  if (!a || a.id !== p.id) {
    void cancelTimerNotifications()
  }
})

// ---- rest -----------------------------------------------------------------

let restToken = 0
let lastBeep: number | null = null

export async function startRest(seconds: number, total?: number) {
  const a = get().active

  if (!a) {
    return
  }

  const token = ++restToken

  lastBeep = null

  if (seconds < 1) {
    get().patchActive({ restEndsAt: null, restTotal: 0, restNotificationId: null })

    return
  }

  const t = getT()
  const next = nextPending(a)
  const body = next
    ? t.session.restOverNext(
        exerciseName(a.exercises[next.exIndex], get().customExercises),
        next.setIndex + 1,
      )
    : t.session.restOverLast

  get().patchActive({
    restEndsAt: Date.now() + seconds * 1000,
    restTotal: Math.max(total ?? seconds, seconds),
    restNotificationId: null,
  })
  const id = await scheduleTimerEnd(seconds, "rest", t.session.restOverTitle, body)

  if (token === restToken && isNonZero(get().active?.restEndsAt)) {
    get().patchActive({ restNotificationId: id })
  } else {
    void cancelNotification(id)
  }
}

export function stopRest() {
  restToken++
  lastBeep = null

  if (!isNonZero(get().active?.restEndsAt)) {
    return
  }

  get().patchActive({ restEndsAt: null, restTotal: 0, restNotificationId: null })
}

export function adjustRest(delta: number) {
  const a = get().active
  const endsAt = nonZero(a?.restEndsAt)

  if (!a || endsAt === undefined) {
    return
  }

  const remaining = Math.max(0, (endsAt - Date.now()) / 1000) + delta

  tap()

  if (remaining < 1) {
    stopRest()

    return
  }

  void startRest(remaining, Math.max(a.restTotal + delta, remaining))
}

// ---- sets -----------------------------------------------------------------

/**
 * Marks a set done and starts the rest. `endedAt` lets a timed set that ended while the app
 * was in background count its rest from the real end time.
 */
export function completeSet(
  exIndex: number,
  setIndex: number,
  extra?: Partial<SetLog>,
  endedAt?: number,
): "ok" | "all-done" {
  const a0 = get().active
  const ex0 = a0?.exercises[exIndex]
  const set0 = ex0 ? itemAt(ex0.sets, setIndex) : undefined

  if (!a0 || !ex0 || !set0 || set0.done) {
    return "ok"
  }

  const t = a0.timedSet

  if (t && !(t.exUid === ex0.uid && t.setIndex === setIndex)) {
    get().patchActive({ timedSet: null })
  }

  tap()
  const doneAt = endedAt ?? Date.now()

  get().updateSet(exIndex, setIndex, { ...extra, done: true, doneAt })
  const a = get().active

  if (!a) {
    return "ok"
  }

  const ex = a.exercises[exIndex]

  if (ex.sets.every((s) => s.done)) {
    const next = nextPending({ ...a, currentIndex: exIndex })

    if (!next) {
      stopRest()
      emit("all-done")

      return "all-done"
    }

    get().patchActive({ currentIndex: next.exIndex })
  }

  void startRest(ex.rest - (Date.now() - doneAt) / 1000, ex.rest)

  return "ok"
}

export async function startTimedSet(exIndex: number, setIndex: number, seconds: number) {
  const a = get().active
  const ex = a?.exercises[exIndex]

  if (!a || !ex?.sets[setIndex] || seconds < 1) {
    return
  }

  tap()
  stopRest()
  lastBeep = null
  const endsAt = Date.now() + seconds * 1000

  get().patchActive({
    currentIndex: exIndex,
    timedSet: { exUid: ex.uid, setIndex, endsAt, total: seconds, notificationId: null },
  })
  const t = getT()
  const id = await scheduleTimerEnd(
    seconds,
    "timed",
    t.session.timedSetTitle,
    t.session.timedSetBody(exerciseName(ex, get().customExercises), setIndex + 1, seconds),
  )
  const cur = get().active?.timedSet

  if (cur?.endsAt === endsAt) {
    get().patchActive({ timedSet: { ...cur, notificationId: id } })
  } else {
    void cancelNotification(id)
  }
}

export function stopTimedSet() {
  lastBeep = null

  if (get().active?.timedSet) {
    get().patchActive({ timedSet: null })
  }
}

// ---- tick -----------------------------------------------------------------

/** Plays 3-2-1 beeps and resolves finished timers. Safe to call any time. */
function tick() {
  const now = Date.now()
  const a = get().active
  const target = nonZero(a?.timedSet?.endsAt ?? a?.restEndsAt)

  if (!a || target === undefined) {
    lastBeep = null

    return
  }

  const foreground = AppState.currentState === "active"
  const remainingMs = target - now

  if (remainingMs > 0) {
    const sec = Math.ceil(remainingMs / 1000)

    if (sec <= 3 && lastBeep !== sec) {
      lastBeep = sec

      if (foreground) {
        countdownTick()
      }
    }

    return
  }

  lastBeep = null
  // Ended while in background: the notification already rang, stay quiet.
  const silent = !foreground || remainingMs < -2500

  if (a.timedSet) {
    const { exUid, setIndex, total, endsAt } = a.timedSet
    const exIndex = a.exercises.findIndex((e) => e.uid === exUid)

    get().patchActive({ timedSet: null })

    if (!silent) {
      timerDone()
    }

    if (exIndex >= 0) {
      completeSet(exIndex, setIndex, { duration: total }, endsAt)
    }

    return
  }

  get().patchActive({ restEndsAt: null, restTotal: 0, restNotificationId: null })

  if (silent) {
    return
  }

  timerDone()
  emit("rest-ended")
}

/** Ticks now, every 250 ms and when the app comes back to the foreground. Returns the cleanup. */
function startTicker(): () => void {
  tick()
  const id = setInterval(tick, 250)
  const sub = AppState.addEventListener("change", (st) => {
    if (st === "active") {
      tick()
    }
  })

  return () => {
    clearInterval(id)
    sub.remove()
  }
}

/** Mounted once at the root: runs the engine while a timer is running, on any screen. */
export function useSessionTicker() {
  const running = useStore(
    (s) => isNonZero(s.active?.restEndsAt) || (s.active?.timedSet ?? null) !== null,
  )

  useEffect(() => (running ? startTicker() : undefined), [running])
}
