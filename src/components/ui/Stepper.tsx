import { useState } from "react"
import { Text, TextInput, useWindowDimensions, View } from "react-native"
import { useT } from "@/i18n"
import { IOS } from "@/lib/layout"
import { sanitizeNumber } from "@/lib/numbers"
import { colors } from "@/theme"
import { IconButton } from "./Button"
import { Row } from "./layout"
import { styles } from "./styles"

export type StepSource = "step" | "type"

/** Beyond this, the digits stop growing with the system text size (the row has no room left). */
const MAX_FONT_SCALE = 1.35
const MONO_ADVANCE = 0.6

/**
 * `parseFloat`, not `Number`: an empty field must parse to NaN (ignored), not 0, and "12." must keep
 * parsing to 12 while the user is still typing decimals.
 */
function parseTyped(text: string) {
  // oxlint-disable-next-line unicorn/prefer-number-coercion -- Number("") is 0; an empty field must stay NaN (no change)
  return Number.parseFloat(text)
}

/** Numeric field with − / + buttons. Keeps a local text buffer so decimals can be typed. */
export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
  suffix,
  width = 56,
  compact,
  integer,
}: {
  value: number | undefined
  /** `source` tells whether the change comes from the −/+ buttons or from typing. */
  onChange: (v: number, source: StepSource) => void
  step?: number
  min?: number
  max?: number
  suffix?: string
  width?: number
  compact?: boolean
  integer?: boolean
}) {
  const t = useT()
  const [text, setText] = useState(value === undefined ? "" : String(value))
  const [prevValue, setPrevValue] = useState(value)
  const isCompact = compact === true
  // Larger system text (Dynamic Type / font size): widen the field with it so "135" never shows as "13".
  const { fontScale } = useWindowDimensions()
  const fieldWidth = width * Math.min(Math.max(fontScale, 1), MAX_FONT_SCALE)
  // iOS does not re-measure the input when a step changes its length: size it from the text instead
  const textWidth =
    Math.max(text.length, 1) *
    styles.stepInput.fontSize *
    MONO_ADVANCE *
    Math.min(fontScale, MAX_FONT_SCALE)
  const isInteger = integer === true
  const hasSuffix = suffix !== undefined && suffix !== ""

  if (value !== prevValue) {
    // keep partially typed text like "12." if it still parses to the same number
    setPrevValue(value)

    if (parseTyped(text) !== value) {
      setText(value === undefined ? "" : String(value))
    }
  }

  const clamp = (n: number) => {
    const r = isInteger ? Math.round(n) : Math.round(n * 100) / 100

    return Math.min(max, Math.max(min, r))
  }
  const btn = isCompact ? styles.stepBtnCompact : styles.stepBtn

  return (
    <Row style={{ gap: isCompact ? 4 : 8 }}>
      <IconButton
        icon="remove"
        label={t.common.decrease}
        size={isCompact ? 15 : 17}
        color={colors.muted}
        disabled={(value ?? 0) <= min}
        onPress={() => {
          onChange(clamp((value ?? 0) - step), "step")
        }}
        style={btn}
      />
      <View style={[styles.stepField, IOS ? { minWidth: fieldWidth } : { width: fieldWidth }]}>
        <TextInput
          value={text}
          onChangeText={(raw) => {
            const typed = sanitizeNumber(raw, isInteger)

            setText(typed)
            const n = parseTyped(typed)

            if (!Number.isNaN(n)) {
              onChange(clamp(n), "type")
            }
          }}
          onBlur={() => {
            setText(value === undefined ? "" : String(value))
          }}
          keyboardType={isInteger ? "number-pad" : "decimal-pad"}
          selectTextOnFocus
          maxLength={7}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          style={
            IOS
              ? [
                  styles.stepInput,
                  { flexGrow: 1, minWidth: textWidth, textAlign: hasSuffix ? "right" : "center" },
                ]
              : styles.stepInput
          }
          placeholder="0"
          placeholderTextColor={colors.faint}
        />
        {hasSuffix ? (
          <Text
            style={IOS ? [styles.stepSuffix, { flexGrow: 1 }] : styles.stepSuffix}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {suffix}
          </Text>
        ) : null}
      </View>
      <IconButton
        icon="add"
        label={t.common.increase}
        size={isCompact ? 15 : 17}
        color={colors.muted}
        disabled={(value ?? 0) >= max}
        onPress={() => {
          onChange(clamp((value ?? 0) + step), "step")
        }}
        style={btn}
      />
    </Row>
  )
}
