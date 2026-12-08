import { describe, expect, it } from "vitest"
import { sanitizeNumber } from "../numbers"

describe("sanitizeNumber", () => {
  it("stops integers at the decimal separator instead of gluing digits", () => {
    expect(sanitizeNumber("12.5", true)).toBe("12")
    expect(sanitizeNumber("12,5", true)).toBe("12")
  })

  it("keeps a single decimal separator, normalised to a dot", () => {
    expect(sanitizeNumber("12,5", false)).toBe("12.5")
    expect(sanitizeNumber("1.2.3", false)).toBe("1.23")
    expect(sanitizeNumber(",5", false)).toBe("0.5")
  })

  it("drops anything that is not a digit and caps the length", () => {
    expect(sanitizeNumber("a1b2 kg", true)).toBe("12")
    expect(sanitizeNumber("123456789", true)).toBe("1234567")
    expect(sanitizeNumber("", false)).toBe("")
  })
})
