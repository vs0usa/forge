import { Pressable, Text, type StyleProp, type ViewStyle } from "react-native"
import { colors } from "@/theme"
import { styles } from "./styles"

/** Outlined pill. Active = filled with `color` (white by default; lime stays for primary actions). */
export function Chip({
  label,
  active,
  onPress,
  color = colors.text,
  style,
}: {
  label: string
  active?: boolean
  onPress?: () => void
  color?: string
  style?: StyleProp<ViewStyle>
}) {
  const isActive = active === true

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      style={({ pressed }) => [
        styles.chip,
        isActive ? { backgroundColor: color, borderColor: color } : null,
        pressed && { opacity: 0.6 },
        style,
      ]}
    >
      <Text style={[styles.chipText, isActive ? { color: "#000" } : null]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  )
}

/** Small uppercase text button used as a section action ("+ ADD"). */
export function TextAction({
  label,
  onPress,
  color = colors.accent,
}: {
  label: string
  onPress: () => void
  color?: string
}) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={({ pressed }) => pressed && { opacity: 0.5 }}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  )
}
