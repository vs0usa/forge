/** Keeps digits and (unless `integer`) a single decimal separator. */
export function sanitizeNumber(t: string, integer: boolean): string {
  let out = ""
  let sep = false

  for (const ch of t) {
    if (ch >= "0" && ch <= "9") {
      out += ch
    } else if (integer && (ch === "." || ch === ",")) {
      // '12.5' -> '12', not '125'
      break
    } else if (!integer && !sep && (ch === "." || ch === ",")) {
      out += out ? "." : "0."
      sep = true
    }
  }

  return out.slice(0, 7)
}
