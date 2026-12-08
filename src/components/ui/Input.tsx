import type { ComponentProps } from "react"
import { TextInput, type StyleProp, type TextStyle } from "react-native"
import { colors } from "@/theme"
import { styles } from "./styles"

export function Input(props: ComponentProps<typeof TextInput> & { style?: StyleProp<TextStyle> }) {
  return (
    <TextInput
      placeholderTextColor={colors.faint}
      cursorColor={colors.accent}
      selectionColor={`${colors.accent}66`}
      {...props}
      style={[styles.input, props.style]}
    />
  )
}
