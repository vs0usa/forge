import type Ionicons from "@expo/vector-icons/Ionicons"
import type { ComponentProps } from "react"
import { Text, type TextProps } from "react-native"
import { styles } from "./styles"

export type IconName = ComponentProps<typeof Ionicons>["name"]

type Variant = "display" | "h1" | "h2" | "h3" | "body" | "muted" | "small" | "label" | "mono"

/** Past this, a one-word screen title no longer fits the width and breaks mid-word. */
const DISPLAY_MAX_FONT_SCALE = 1.4

export function T({ v = "body", style, ...rest }: TextProps & { v?: Variant }) {
  return (
    <Text
      maxFontSizeMultiplier={v === "display" ? DISPLAY_MAX_FONT_SCALE : undefined}
      {...rest}
      style={[styles[v], style]}
    />
  )
}
