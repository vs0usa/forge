import type { Messages } from "@/i18n/core"
import type { SessionExercise, SetLog } from "@/lib/types"

/** "12 × 40 kg", "10 reps", "45 s · 10 kg"; empty for a missing set. */
export function setLabel(e: SessionExercise, s: SetLog | undefined, unit: string, t: Messages) {
  if (!s) {
    return ""
  }

  if (e.mode === "time") {
    return `${s.duration ?? 0} ${t.common.seconds}${s.weight !== undefined && s.weight !== 0 ? ` · ${s.weight} ${unit}` : ""}`
  }

  return `${s.reps ?? 0}${s.weight !== undefined && s.weight !== 0 ? ` × ${s.weight} ${unit}` : ` ${t.common.reps}`}`
}
