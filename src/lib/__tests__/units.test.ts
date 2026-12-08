import { describe, expect, it } from "vitest"
import { convertWeight } from "../units"

describe("convertWeight", () => {
  it("rounds to 0.5 lb and 0.25 kg plates", () => {
    expect(convertWeight(60, "lb")).toBe(132.5)
    expect(convertWeight(22, "lb")).toBe(48.5)
    expect(convertWeight(132.5, "kg")).toBe(60)
    expect(convertWeight(17.5, "kg")).toBe(8)
  })

  it("keeps bodyweight sets untouched", () => {
    expect(convertWeight(undefined, "lb")).toBeUndefined()
    expect(convertWeight(0, "kg")).toBe(0)
  })

  it("survives a kg -> lb -> kg round trip within a quarter kilo", () => {
    for (let kg = 1; kg <= 300; kg += 0.25) {
      const back = convertWeight(convertWeight(kg, "lb"), "kg")

      expect(back).toBeDefined()
      expect(Math.abs(back! - kg)).toBeLessThanOrEqual(0.25)
    }
  })
})
