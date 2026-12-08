import type { ReactNode } from "react"
import Ionicons from "@expo/vector-icons/Ionicons"
import { View, type StyleProp, type ViewStyle } from "react-native"
import { colors, spacing } from "@/theme"
import { styles } from "./styles"
import { T, type IconName } from "./T"

export function Section({
  title,
  action,
  children,
  style,
}: {
  title: string
  action?: ReactNode
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  return (
    <View style={[{ marginTop: spacing.xxl }, style]}>
      <View style={styles.sectionHeader}>
        <T v="label">{title}</T>
        {action}
      </View>
      {children}
    </View>
  )
}

export function Empty({
  icon,
  title,
  text,
  children,
}: {
  icon: IconName
  title: string
  text?: string
  children?: ReactNode
}) {
  // any truthy node: an element, a non-empty string, a non-zero number
  const hasChildren = Boolean(children)

  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={28} color={colors.faint} style={{ marginBottom: spacing.md }} />
      <T v="h3" style={{ textAlign: "center" }}>
        {title}
      </T>
      {text !== undefined && text !== "" ? (
        <T v="muted" style={{ textAlign: "center", marginTop: 4 }}>
          {text}
        </T>
      ) : null}
      {hasChildren ? (
        <View style={{ marginTop: spacing.lg, alignSelf: "stretch" }}>{children}</View>
      ) : null}
    </View>
  )
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: "row", alignItems: "center" }, style]}>{children}</View>
}

export function ProgressBar({
  value,
  color = colors.accent,
  height = 2,
}: {
  value: number
  color?: string
  height?: number
}) {
  return (
    <View
      style={{ height, borderRadius: height, backgroundColor: colors.border, overflow: "hidden" }}
    >
      <View
        style={{
          width: `${Math.max(0, Math.min(1, value)) * 100}%`,
          height: "100%",
          backgroundColor: color,
          borderRadius: height,
        }}
      />
    </View>
  )
}
