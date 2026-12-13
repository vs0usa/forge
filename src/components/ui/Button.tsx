import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, Text, type StyleProp, type ViewStyle } from "react-native"
import { Glass, useGlass } from "@/components/native/Glass"
import { colors, radius } from "@/theme"
import type { IconName } from "./T"
import { styles } from "./styles"

/** Opacity of a plain (non-glass) pressable: dimmed while disabled, faded while pressed. */
function feedbackOpacity(disabled: boolean, pressed: boolean, dimmed: number, faded: number) {
  if (disabled) {
    return dimmed
  }

  return pressed ? faded : 1
}

export function Button({
  title,
  onPress,
  icon,
  variant = "primary",
  style,
  disabled,
  small,
}: {
  title: string
  onPress: () => void
  icon?: IconName
  variant?: "primary" | "secondary" | "ghost" | "danger"
  style?: StyleProp<ViewStyle>
  disabled?: boolean
  small?: boolean
}) {
  const fg = {
    primary: colors.accentText,
    secondary: colors.text,
    ghost: colors.muted,
    danger: colors.danger,
  }[variant]
  const glass = useGlass()
  const isDisabled = disabled === true
  const isSmall = small === true

  if (glass && variant !== "ghost") {
    // iOS 26: Liquid Glass capsule. Primary = lime-tinted glass. No opacity on glass (it would stop rendering).
    // (`fg` is already `accentText` for primary.)
    const c = isDisabled ? colors.faint : fg

    return (
      <Glass
        interactive={!isDisabled}
        tint={variant === "primary" && !isDisabled ? colors.accent : undefined}
        style={[{ borderRadius: radius.pill }, style]}
      >
        <Pressable
          onPress={onPress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ disabled }}
          style={[styles.button, isSmall && styles.buttonSmall]}
        >
          {icon && <Ionicons name={icon} size={isSmall ? 15 : 18} color={c} />}
          <Text style={[styles.buttonText, isSmall && { fontSize: 14 }, { color: c }]}>
            {title}
          </Text>
        </Pressable>
      </Glass>
    )
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.button,
        isSmall && styles.buttonSmall,
        variant === "primary" && { backgroundColor: colors.accent },
        (variant === "secondary" || variant === "danger") && {
          borderWidth: 1,
          borderColor: variant === "danger" ? `${colors.danger}55` : colors.border,
        },
        { opacity: feedbackOpacity(isDisabled, pressed, 0.35, 0.7) },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={isSmall ? 15 : 18} color={fg} />}
      <Text style={[styles.buttonText, isSmall && { fontSize: 14 }, { color: fg }]}>{title}</Text>
    </Pressable>
  )
}

export function IconButton({
  icon,
  onPress,
  color = colors.text,
  size = 22,
  bg,
  style,
  disabled,
  label,
  glass: wantGlass,
}: {
  icon: IconName
  onPress: () => void
  color?: string
  size?: number
  bg?: string
  style?: StyleProp<ViewStyle>
  disabled?: boolean
  label?: string
  /** iOS 26: draw a Liquid Glass circle behind the icon (floating controls). Buttons with `bg` get it automatically. */
  glass?: boolean
}) {
  const hasGlass = useGlass()
  const isDisabled = disabled === true
  const hasBg = bg !== undefined && bg !== ""

  if (hasGlass && (wantGlass === true || hasBg)) {
    return (
      <Glass interactive={!isDisabled} style={[styles.iconButton, { padding: 0 }, style]}>
        <Pressable
          onPress={onPress}
          disabled={disabled}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={[styles.iconButton, styles.iconButtonGlass]}
        >
          <Ionicons name={icon} size={size} color={isDisabled ? colors.faint : color} />
        </Pressable>
      </Glass>
    )
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.iconButton,
        hasBg ? { backgroundColor: bg } : null,
        { opacity: feedbackOpacity(isDisabled, pressed, 0.25, 0.5) },
        style,
      ]}
    >
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  )
}
