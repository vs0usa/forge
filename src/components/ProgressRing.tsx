import type { ReactNode } from "react"
import { View } from "react-native"
import Svg, { Circle } from "react-native-svg"
import { colors } from "@/theme"

/** Circular progress (0..1) drawn with react-native-svg; children are centered inside. */
export function ProgressRing({
  size,
  progress,
  stroke = 6,
  color = colors.accent,
  track = colors.border,
  children,
}: {
  size: number
  progress: number
  stroke?: number
  color?: string
  track?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.max(0, Math.min(1, progress))

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg
        width={size}
        height={size}
        style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}
      >
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {p > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={c * (1 - p)}
          />
        )}
      </Svg>
      {children}
    </View>
  )
}
