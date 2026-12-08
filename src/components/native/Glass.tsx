import { View, type ViewProps } from "react-native"

export type GlassProps = ViewProps & {
  /** Tint of the glass (iOS 26+). */
  tint?: string
  /** Glass reacts to touches (scale / shimmer) — use for controls. */
  interactive?: boolean
  /** Background used where Liquid Glass is unavailable (Android, iOS < 26, Reduce Transparency). */
  fallbackColor?: string
}

/** Android / web: Liquid Glass does not exist, render a plain view with the fallback background. */
export function useGlass() {
  return false
}

export function Glass({
  tint: _tint,
  interactive: _interactive,
  fallbackColor,
  style,
  ...rest
}: GlassProps) {
  const hasFallback = fallbackColor !== undefined && fallbackColor !== ""

  return <View {...rest} style={[hasFallback ? { backgroundColor: fallbackColor } : null, style]} />
}

export function GlassGroup({ spacing: _spacing, ...rest }: ViewProps & { spacing?: number }) {
  return <View {...rest} />
}
