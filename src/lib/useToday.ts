import { useEffect, useState } from "react"
import { AppState } from "react-native"
import { dateKey } from "./format"

/** Today's date key that rolls over at midnight and when the app comes back to the foreground. */
export function useTodayKey(): string {
  const [key, setKey] = useState(() => dateKey())

  useEffect(() => {
    const refresh = () => {
      setKey(dateKey())
    }
    const now = new Date()
    const midnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      1,
    ).getTime()
    const t = setTimeout(refresh, midnight - now.getTime())
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        refresh()
      }
    })

    return () => {
      clearTimeout(t)
      sub.remove()
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- `key` re-arms the timer: each rollover schedules the next midnight
  }, [key])

  return key
}
