import { describe, expect, it } from "vitest"
import {
  dateKey,
  formatNumber,
  humanDuration,
  longDate,
  mmss,
  monthYear,
  parseTime,
  restLabel,
  shortDate,
  startOfWeek,
  timeString,
} from "../format"

describe("format", () => {
  it("formats timers as m:ss, h:mm:ss past an hour, never negative", () => {
    expect(mmss(75)).toBe("1:15")
    expect(mmss(3725)).toBe("1:02:05")
    expect(mmss(-4)).toBe("0:00")
    expect(mmss(59.6)).toBe("1:00")
  })

  it("formats durations for humans", () => {
    expect(humanDuration(300, "en")).toBe("5 min")
    expect(humanDuration(3725, "en")).toBe("1h 02")
    expect(humanDuration(3725, "fr")).toBe("1 h 02")
  })

  it("labels rest times", () => {
    expect(restLabel(45)).toBe("45 s")
    expect(restLabel(90)).toBe("1 min 30")
    expect(restLabel(120)).toBe("2 min")
  })

  it("builds local date keys", () => {
    expect(dateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05")
    expect(dateKey(new Date(2026, 11, 31).getTime())).toBe("2026-12-31")
  })

  it("starts weeks on Monday", () => {
    // Sunday 6 Dec 2026 belongs to the week of Monday 30 Nov.
    expect(dateKey(startOfWeek(new Date(2026, 11, 6, 15)))).toBe("2026-11-30")
    expect(dateKey(startOfWeek(new Date(2026, 11, 7, 8)))).toBe("2026-12-07")
  })

  it("parses and prints HH:MM", () => {
    expect(parseTime("07:05")).toEqual({ hour: 7, minute: 5 })
    expect(parseTime("garbage")).toEqual({ hour: 0, minute: 0 })
    expect(timeString(7, 5)).toBe("07:05")
  })

  it("groups thousands per language", () => {
    expect(formatNumber(4380, "en")).toBe("4,380")
    expect(formatNumber(4380, "fr")).toBe("4 380")
    expect(formatNumber(999.6, "fr")).toBe("1 000")
  })

  it("writes dates per language", () => {
    // Tuesday, December 8, 2026
    const d = new Date(2026, 11, 8, 12)

    expect(longDate(d, "en")).toBe("Tuesday, December 8")
    expect(longDate(d, "fr")).toBe("Mardi 8 décembre")
    expect(shortDate(d, "en")).toBe("Tue Dec 8")
    expect(shortDate(d, "fr")).toBe("Mar 8 déc.")
    expect(monthYear(d, "en")).toBe("December 2026")
    expect(monthYear(d, "fr")).toBe("Décembre 2026")
  })
})
