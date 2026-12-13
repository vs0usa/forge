import { describe, expect, it } from "vitest"
import { messagesFor } from "@/i18n/core"
import { LIBRARY, exerciseLabel, libraryFor, searchExercises } from "@/lib/exercises"
import { buildSupplements, daysToPlan, isDayPlanned, weekSchedule } from "@/lib/onboarding"
import { migrateState } from "@/lib/storeSlices/persistence"

describe("onboarding supplements", () => {
  it("creates daily supplement reminders", () => {
    const [creatine] = buildSupplements(["creatine"], messagesFor("en").onboarding.supplements)

    expect(creatine).toMatchObject({
      name: "Creatine",
      dose: "5 g",
      times: ["09:00"],
      enabled: true,
    })
    expect(creatine.days).toHaveLength(7)
  })
})

describe("onboarding week", () => {
  const full = {
    id: "a",
    exercises: [{ uid: "1", exerciseId: "Plank", mode: "time" as const, rest: 30, sets: [] }],
  }
  const empty = { id: "b", exercises: [] }

  it("counts a day as planned once it is a rest day or a workout with exercises", () => {
    expect(isDayPlanned(undefined, [full])).toBe(false)
    expect(isDayPlanned({ kind: "rest" }, [])).toBe(true)
    expect(isDayPlanned({ kind: "workout", workoutId: "a" }, [full, empty])).toBe(true)
    expect(isDayPlanned({ kind: "workout", workoutId: "b" }, [full, empty])).toBe(false)
    expect(isDayPlanned({ kind: "workout", workoutId: "gone" }, [full])).toBe(false)
  })

  it("lists the days left to plan, Monday first", () => {
    expect(daysToPlan({}, [])).toEqual([1, 2, 3, 4, 5, 6, 0])
    expect(
      daysToPlan({ 1: { kind: "rest" }, 0: { kind: "workout", workoutId: "b" } }, [empty]),
    ).toEqual([2, 3, 4, 5, 6, 0])
  })

  it("gives every day its own workout, or a rest day", () => {
    expect(
      weekSchedule({
        1: { kind: "workout", workoutId: "a" },
        2: { kind: "rest" },
        4: { kind: "workout", workoutId: "b" },
      }),
    ).toEqual({ "1": "a", "2": null, "3": null, "4": "b", "5": null, "6": null, "0": null })
  })
})

describe("v3 migration", () => {
  it("keeps the program of an install that was already set up", () => {
    expect(migrateState({ seeded: true, workouts: [] }, 2)).toEqual({
      onboarded: true,
      workouts: [],
    })
    expect(migrateState({ seeded: false }, 2)).toEqual({ onboarded: false })
  })
})

describe("exercise names", () => {
  it("are translated to French for the whole library, without duplicates", () => {
    const names = LIBRARY.map((e) => exerciseLabel(e, "fr"))

    expect(LIBRARY.filter((e) => exerciseLabel(e, "fr") === e.name).length).toBeLessThan(40)
    expect(new Set(names.map((n) => n.toLowerCase())).size).toBe(names.length)
  })

  it("keep the name typed for a custom exercise", () => {
    expect(exerciseLabel({ id: "custom_x", name: "Mon exo", custom: true }, "fr")).toBe("Mon exo")
  })

  it("can be searched in French and English", () => {
    const fr = searchExercises(LIBRARY, "soulevé de terre roumain", { locale: "fr" }).map(
      (e) => e.id,
    )
    const en = searchExercises(LIBRARY, "romanian deadlift", { locale: "en" }).map((e) => e.id)

    expect(fr).toContain("Romanian_Deadlift")
    expect(en).toContain("Romanian_Deadlift")
    expect(searchExercises(LIBRARY, "developpe couche", { locale: "fr" }).length).toBeGreaterThan(3)
  })

  it("sort the library by name in each language", () => {
    const fr = libraryFor("fr").map((e) => exerciseLabel(e, "fr"))

    expect(fr.slice(0, 50)).toEqual(
      fr
        .slice(0, 50)
        .toSorted((a, b) => a.localeCompare(b, "fr", { sensitivity: "base", numeric: true })),
    )
  })
})
