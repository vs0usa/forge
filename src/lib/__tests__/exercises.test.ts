import { describe, expect, it } from "vitest"
import { exerciseLabel, findExercise, LIBRARY, searchExercises } from "../exercises"

const names = (q: string) =>
  searchExercises(LIBRARY, q, { locale: "en" }).map((e) => e.name.toLowerCase())
const fr = (q: string) =>
  searchExercises(LIBRARY, q, { locale: "fr" }).map((e) => exerciseLabel(e, "fr").toLowerCase())

describe("searchExercises", () => {
  it("understands French synonyms and ignores accents", () => {
    const results = searchExercises(LIBRARY, "pecs haltères", { locale: "fr" })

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

  it("puts the names that match the query first", () => {
    expect(fr("gainage")[0]).toBe("gainage")
    expect(fr("squat")[0]).toMatch(/^squat/u)
    expect(fr("squat")[0]).not.toMatch(/^jeté/u)
    expect(names("bench press")[0]).toMatch(/^bench press/u)
  })

  it("treats 'body only' as including exercises with no equipment", () => {
    const results = searchExercises(LIBRARY, "", { equipment: "body only", locale: "en" })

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
