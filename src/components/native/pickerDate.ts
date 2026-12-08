import { parseTime } from "@/lib/format"

/**
 * Local Date at the "HH:MM" `value`, for the native time pickers (they only read the time of day).
 * Anchored on a fixed day rather than today so render stays pure (no clock read).
 */
export function pickerDate(value: string): Date {
  const { hour, minute } = parseTime(value)

  return new Date(2000, 0, 1, hour, minute, 0, 0)
}
