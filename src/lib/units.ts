import type { Settings } from "./types"

const LB_PER_KG = 2.20462

/**
 * Converts a load to `to`, rounded to what a gym actually has: 0.5 lb or 0.25 kg steps.
 * A missing or zero weight (bodyweight set) stays as is.
 */
export function convertWeight(
  weight: number | undefined,
  to: Settings["unit"],
): number | undefined {
  if (weight === undefined || weight === 0) {
    return weight
  }

  return to === "lb"
    ? Math.round(weight * LB_PER_KG * 2) / 2
    : Math.round((weight / LB_PER_KG) * 4) / 4
}
