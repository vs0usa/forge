import {
  GlassContainer,
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect"
import { useEffect, useState } from "react"
import { AccessibilityInfo, View, type ViewProps } from "react-native"
import type { GlassProps } from "./Glass"

// iOS 26+ built with Xcode 26, not opted out via UIDesignRequiresCompatibility,
// and not one of the early iOS 26 betas that lack the API (those crash).
const SUPPORTED = isLiquidGlassAvailable() && isGlassEffectAPIAvailable()

/** Follows Settings › Accessibility › Reduce Transparency; returns the unsubscribe function. */
function watchReduceTransparency(onChange: (reduce: boolean) => void) {
  // an object, not a `let`: the flag is flipped by the cleanup closure, after the await
  const state = { alive: true }

  void (async () => {
    const reduce = await AccessibilityInfo.isReduceTransparencyEnabled()

    if (state.alive) {
      onChange(reduce)
    }
  })()
  const sub = AccessibilityInfo.addEventListener("reduceTransparencyChanged", onChange)

  return () => {
    state.alive = false
    sub.remove()
  }
}

/** True when Liquid Glass should be drawn (also honours Settings › Accessibility › Reduce Transparency). */
export function useGlass() {
  const [reduce, setReduce] = useState(false)

  useEffect(() => (SUPPORTED ? watchReduceTransparency(setReduce) : undefined), [])

  return SUPPORTED && !reduce
}

/**
 * Liquid Glass surface (expo-glass-effect). Never put an opacity < 1 on it or on a parent:
 * the glass stops rendering. Use `tint` / content colour for disabled states instead.
 */
export function Glass({ tint, interactive, fallbackColor, style, ...rest }: GlassProps) {
  const glass = useGlass()

  if (!glass) {
    const hasFallback = fallbackColor !== undefined && fallbackColor !== ""

    return (
      <View {...rest} style={[hasFallback ? { backgroundColor: fallbackColor } : null, style]} />
    )
  }

  return (
    <GlassView
      {...rest}
      style={style}
      glassEffectStyle="regular"
      colorScheme="dark"
      tintColor={tint}
      isInteractive={interactive}
    />
  )
}

/** Lets neighbouring glass shapes blend into each other like system controls. */
export function GlassGroup({ spacing, ...rest }: ViewProps & { spacing?: number }) {
  const glass = useGlass()

  if (!glass) {
    return <View {...rest} />
  }

  return <GlassContainer {...rest} spacing={spacing} />
}
