import { describe, expect, it } from "vitest"
import type { SessionExercise } from "../types"
import { nextPending } from "../sessionLogic"

const exercise = (done: boolean[]): SessionExercise =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only `sets[].done` matters to nextPending
  ({ sets: done.map((d) => ({ done: d })) }) as unknown as SessionExercise

describe("nextPending", () => {
  it("finds the next undone set from the current exercise", () => {
    const exercises = [exercise([true, false]), exercise([false])]

    expect(nextPending({ exercises, currentIndex: 0 })).toEqual({ exIndex: 0, setIndex: 1 })
    expect(nextPending({ exercises, currentIndex: 1 })).toEqual({ exIndex: 1, setIndex: 0 })
  })

  it("wraps around to earlier exercises", () => {
    const exercises = [exercise([false]), exercise([true, true])]

    expect(nextPending({ exercises, currentIndex: 1 })).toEqual({ exIndex: 0, setIndex: 0 })
  })

  it("returns null once everything is done, and survives out-of-range indexes", () => {
    expect(nextPending({ exercises: [exercise([true])], currentIndex: 0 })).toBeNull()
    expect(nextPending({ exercises: [], currentIndex: 3 })).toBeNull()
    expect(nextPending({ exercises: [exercise([false])], currentIndex: 9 })).toEqual({
      exIndex: 0,
      setIndex: 0,
    })
  })
})
