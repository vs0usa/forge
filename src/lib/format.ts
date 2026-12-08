import { messagesFor, type Locale } from "@/i18n/core"

/** Monday-first order of JS weekdays. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

const toDate = (d: Date | number) => (typeof d === "number" ? new Date(d) : d)

export function dateKey(d: Date | number = new Date()): string {
  const x = typeof d === "number" ? new Date(d) : d

  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`
}

/** "Tuesday, December 8" / "Mardi 8 décembre" */
export function longDate(d: Date | number, locale: Locale): string {
  const x = toDate(d)
  const { dates } = messagesFor(locale)

  return dates.long(
    dates.dayNames[x.getDay()] ?? "",
    x.getDate(),
    dates.monthsLong[x.getMonth()] ?? "",
  )
}

/** "Tue Dec 8" / "Mar 8 déc." */
export function shortDate(d: Date | number, locale: Locale): string {
  const x = toDate(d)
  const { dates } = messagesFor(locale)

  return dates.short(
    dates.dayShort[x.getDay()] ?? "",
    x.getDate(),
    dates.monthsShort[x.getMonth()] ?? "",
  )
}

/** "December 2026" / "Décembre 2026" */
export function monthYear(d: Date | number, locale: Locale): string {
  const x = toDate(d)
  const { dates } = messagesFor(locale)

  return dates.monthYear(dates.monthsLong[x.getMonth()] ?? "", x.getFullYear())
}

export function clock(ts: number): string {
  const d = new Date(ts)

  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}

/** 75 -> "1:15", 3725 -> "1:02:05" */
export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60

  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  }

  return `${m}:${String(sec).padStart(2, "0")}`
}

/** 3725 -> "1h 02" (en) / "1 h 02" (fr), 300 -> "5 min" */
export function humanDuration(totalSeconds: number, locale: Locale): string {
  const m = Math.round(totalSeconds / 60)

  if (m < 60) {
    return `${m} min`
  }

  return messagesFor(locale).dates.hoursMinutes(Math.floor(m / 60), String(m % 60).padStart(2, "0"))
}

/** Seconds -> "90 s" or "2 min 30" */
export function restLabel(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} s`
  }

  const m = Math.floor(seconds / 60)
  const s = seconds % 60

  return s ? `${m} min ${String(s).padStart(2, "0")}` : `${m} min`
}

export function parseTime(t: string): { hour: number; minute: number } {
  // oxlint-disable-next-line unicorn/prefer-number-coercion -- parseInt tolerates trailing junk ("9h" -> 9) where Number() gives NaN
  const [h, m] = t.split(":").map((n) => parseInt(n, 10))

  return { hour: h || 0, minute: m || 0 }
}

export function timeString(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

/** 4380 -> "4,380" (en) / "4 380" (fr) */
export function formatNumber(n: number, locale: Locale): string {
  return Math.round(n)
    .toLocaleString(messagesFor(locale).dates.numberLocale)
    .replaceAll(/ | /gu, " ")
}

/** Start of the week (Monday 00:00) for a given date. */
export function startOfWeek(d: Date = new Date()): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const diff = (x.getDay() + 6) % 7

  x.setDate(x.getDate() - diff)

  return x
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
