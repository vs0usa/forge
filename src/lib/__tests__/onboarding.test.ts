import { describe, expect, it } from "vitest"
import { messagesFor } from "@/i18n/core"
import { findExercise, LIBRARY, exerciseLabel, libraryFor, searchExercises } from "@/lib/exercises"
import {
  buildSupplements,
  buildTemplate,
  planSchedule,
  TEMPLATE_IDS,
  templateExercises,
} from "@/lib/onboarding"
import { migrateState } from "@/lib/storeSlices/persistence"

describe("onboarding templates", () => {
  it("only use exercises of the library", () => {
    for (const id of TEMPLATE_IDS) {
      for (const ex of templateExercises(id).flat()) {
        expect(findExercise(ex), `${id}: ${ex}`).toBeDefined()
      }
    }
  })

  it("are named in the current language, with loads left to the user", () => {
    const [push] = buildTemplate("ppl", 90, messagesFor("fr").onboarding.workoutNames)
    const legs = buildTemplate("ppl", 90, messagesFor("fr").onboarding.workoutNames)[2]

    expect(push.name).toBe("Push")
    expect(legs.name).toBe("Jambes")
    expect(push.exercises.flatMap((e) => e.sets).every((s) => s.weight === 0)).toBe(true)
  })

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

describe("planSchedule", () => {
  it("rotates the workouts over the training days, Monday first", () => {
    // Mon, Wed, Fri, Sun
    expect(planSchedule(["a", "b"], [0, 1, 3, 5])).toEqual({
      "1": "a",
      "2": null,
      "3": "b",
      "4": null,
      "5": "a",
      "6": null,
      "0": "b",
    })
  })

  it("leaves every day free without workouts or days", () => {
    expect(Object.values(planSchedule([], [1, 2, 3])).every((v) => v === null)).toBe(true)
    expect(Object.values(planSchedule(["a"], [])).every((v) => v === null)).toBe(true)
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
    const fr = searchExercises(LIBRARY, "soulevé de terre roumain", {}).map((e) => e.id)
    const en = searchExercises(LIBRARY, "romanian deadlift", {}).map((e) => e.id)

    expect(fr).toContain("Romanian_Deadlift")
    expect(en).toContain("Romanian_Deadlift")
    expect(searchExercises(LIBRARY, "developpe couche", {}).length).toBeGreaterThan(3)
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
