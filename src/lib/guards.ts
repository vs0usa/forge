/** Small, explicit replacements for JS truthiness checks (`strict-boolean-expressions`). */

/** `true` for a defined, non-empty string (what `if (s)` means for `string | null | undefined`). */
export function isNonEmpty(s: string | null | undefined): s is string {
  return s !== undefined && s !== null && s !== ""
}

/** `true` for a defined, non-zero, non-NaN number (what `if (n)` means for an optional number). */
export function isNonZero(n: number | null | undefined): boolean {
  return nonZero(n) !== undefined
}

/** `n` when it is truthy (defined, non-zero, non-NaN), `undefined` otherwise. */
export function nonZero(n: number | null | undefined): number | undefined {
  if (n === undefined || n === null || n === 0 || Number.isNaN(n)) {
    return undefined
  }

  return n
}

/** `list[index]`, typed as possibly missing (out of range). Unlike `Array#at`, negative indexes give `undefined`. */
export function itemAt<T>(list: readonly T[], index: number): T | undefined {
  return list[index]
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null
}
