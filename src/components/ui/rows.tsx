import type { ReactNode } from "react"
import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, View } from "react-native"
import { Toggle } from "@/components/native/Toggle"
import { colors, spacing } from "@/theme"
import { Row } from "./layout"
import { styles } from "./styles"
import { T, type IconName } from "./T"

export function ToggleRow({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string
  subtitle?: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <Row style={styles.listRow}>
      <View style={{ flex: 1, paddingRight: spacing.md }}>
        <T>{title}</T>
        {subtitle !== undefined && subtitle !== "" ? <T v="small">{subtitle}</T> : null}
      </View>
      <Toggle value={value} onChange={onChange} label={title} />
    </Row>
  )
}

export function LinkRow({
  title,
  subtitle,
  icon,
  onPress,
  right,
  color,
}: {
  title: string
  subtitle?: string
  icon?: IconName
  onPress: () => void
  right?: ReactNode
  color?: string
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        subtitle !== undefined && subtitle !== "" ? `${title}, ${subtitle}` : title
      }
      style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.6 }]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={19}
          color={color ?? colors.muted}
          style={{ marginRight: spacing.md }}
        />
      ) : null}
      <View style={{ flex: 1 }}>
        <T style={color !== undefined && color !== "" ? { color } : null}>{title}</T>
        {subtitle !== undefined && subtitle !== "" ? <T v="small">{subtitle}</T> : null}
      </View>
      {right ?? <Ionicons name="chevron-forward" size={16} color={colors.faint} />}
    </Pressable>
  )
}
