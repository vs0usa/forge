import { useState } from "react"
import { Text, TextInput, View } from "react-native"
import { useT } from "@/i18n"
import { sanitizeNumber } from "@/lib/numbers"
import { colors } from "@/theme"
import { IconButton } from "./Button"
import { Row } from "./layout"
import { styles } from "./styles"

export type StepSource = "step" | "type"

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
  const isInteger = integer === true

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
      <View style={[styles.stepField, { width }]}>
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
          style={styles.stepInput}
          placeholder="0"
          placeholderTextColor={colors.faint}
        />
        {suffix !== undefined && suffix !== "" ? (
          <Text style={styles.stepSuffix}>{suffix}</Text>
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
