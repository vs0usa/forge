import type Ionicons from "@expo/vector-icons/Ionicons"
import type { ComponentProps } from "react"
import { Text, type TextProps } from "react-native"
import { styles } from "./styles"

export type IconName = ComponentProps<typeof Ionicons>["name"]

type Variant = "display" | "h1" | "h2" | "h3" | "body" | "muted" | "small" | "label" | "mono"

export function T({ v = "body", style, ...rest }: TextProps & { v?: Variant }) {
  return <Text {...rest} style={[styles[v], style]} />
}
