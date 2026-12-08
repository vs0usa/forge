import type { ActiveSession } from "./types"

/** Next undone set, starting from the current exercise and wrapping around. */
export function nextPending(
  a: Pick<ActiveSession, "exercises" | "currentIndex">,
): { exIndex: number; setIndex: number } | null {
  const n = a.exercises.length
  const start = Math.min(Math.max(0, a.currentIndex), Math.max(0, n - 1))

  for (let k = 0; k < n; k++) {
    const i = (start + k) % n
    const j = a.exercises[i].sets.findIndex((s) => !s.done)

    if (j >= 0) {
      return { exIndex: i, setIndex: j }
    }
  }

  return null
}
