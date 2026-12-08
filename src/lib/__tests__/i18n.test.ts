import { describe, expect, it } from "vitest"
import { messagesFor, resolveLocale } from "@/i18n/core"

describe("i18n", () => {
  it("follows the device language when it is supported, else falls back to English", () => {
    expect(resolveLocale("system", "fr")).toBe("fr")
    expect(resolveLocale("system", "en")).toBe("en")
    expect(resolveLocale("system", "de")).toBe("en")
    expect(resolveLocale("system", null)).toBe("en")
  })

  it("lets the user's choice override the device language", () => {
    expect(resolveLocale("en", "fr")).toBe("en")
    expect(resolveLocale("fr", "en")).toBe("fr")
  })

  it("translates every library label", () => {
    const en = messagesFor("en").catalog
    const fr = messagesFor("fr").catalog

    expect(Object.keys(fr.muscles)).toEqual(Object.keys(en.muscles))
    expect(Object.keys(fr.equipment)).toEqual(Object.keys(en.equipment))
    expect(Object.keys(fr.categories)).toEqual(Object.keys(en.categories))
  })
})
