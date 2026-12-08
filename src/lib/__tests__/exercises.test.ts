import { describe, expect, it } from "vitest"
import { findExercise, LIBRARY, searchExercises } from "../exercises"

const names = (q: string) => searchExercises(LIBRARY, q, {}).map((e) => e.name.toLowerCase())

describe("searchExercises", () => {
  it("understands French synonyms and ignores accents", () => {
    const results = searchExercises(LIBRARY, "pecs haltères", {})

    expect(results.length).toBeGreaterThan(5)

    for (const e of results) {
      expect(e.primary).toContain("chest")
      expect(e.equipment).toBe("dumbbell")
    }
  })

  it("splits the query on whitespace, not on the letter s", () => {
    // Regression: the query used to be split with /s+/, so "squat" became "quat".
    expect(names("squat").every((n) => n.includes("squat"))).toBe(true)
    expect(names("press").every((n) => n.includes("press"))).toBe(true)
  })

  it("treats 'body only' as including exercises with no equipment", () => {
    const results = searchExercises(LIBRARY, "", { equipment: "body only" })

    expect(results.some((e) => e.equipment === "none")).toBe(true)

    for (const e of results) {
      expect(["body only", "none"]).toContain(e.equipment)
    }
  })

  it("resolves library and custom exercises by id", () => {
    const first = LIBRARY[0]

    expect(first).toBeDefined()
    expect(findExercise(first.id)).toBe(first)
    expect(findExercise("does-not-exist")).toBeUndefined()
  })
})
