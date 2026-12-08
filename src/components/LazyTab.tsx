import type { ReactNode } from "react"
import { useFocusEffect } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { View } from "react-native"
import { afterFirstContent } from "@/lib/perf"
import { colors } from "@/theme"

/**
 * Native tabs render every tab at launch. This keeps a background tab empty until it is opened, or
 * until `idleDelayMs` after the first screen is painted (preloaded in the background, so the first
 * switch to it stays instant without slowing down the cold start).
 */
export function LazyTab({ children, idleDelayMs }: { children: ReactNode; idleDelayMs: number }) {
  const [mounted, setMounted] = useState(false)

  useFocusEffect(
    useCallback(() => {
      setMounted(true)
    }, []),
  )
  useEffect(
    () =>
      afterFirstContent(() => {
        setMounted(true)
      }, idleDelayMs),
    [idleDelayMs],
  )

  return mounted ? children : <View style={{ flex: 1, backgroundColor: colors.bg }} />
}
