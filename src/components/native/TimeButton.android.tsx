import { Host, TimePickerDialog } from "@expo/ui/jetpack-compose"
import Ionicons from "@expo/vector-icons/Ionicons"
import { useState } from "react"
import { Pressable, StyleSheet, Text } from "react-native"
import { useT } from "@/i18n"
import { timeString } from "@/lib/format"
import { colors, fonts, radius } from "@/theme"
import { pickerDate } from "./pickerDate"

/** "HH:MM" button that opens the Material 3 time picker dialog. */
export function TimeButton({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const initial = pickerDate(value)

  return (
    <>
      <Pressable
        onPress={() => {
          setOpen(true)
        }}
        style={({ pressed }) => [styles.btn, pressed && { opacity: 0.6 }]}
        hitSlop={6}
      >
        <Ionicons name="alarm-outline" size={15} color={colors.muted} />
        <Text style={styles.text}>{value}</Text>
      </Pressable>
      {open && (
        <Host matchContents colorScheme="dark" seedColor={colors.accent}>
          <TimePickerDialog
            initialDate={initial.toISOString()}
            is24Hour
            color={colors.accent}
            elementColors={{
              containerColor: colors.cardAlt,
              clockDialColor: colors.bg,
              clockDialContentColor: colors.text,
              clockDialSelectedContentColor: colors.accentText,
              selectorColor: colors.accent,
              timeSelectorSelectedContainerColor: colors.accent,
              timeSelectorSelectedContentColor: colors.accentText,
              timeSelectorContainerColor: colors.bg,
              timeSelectorContentColor: colors.text,
            }}
            confirmButtonLabel={t.common.ok}
            dismissButtonLabel={t.common.cancel}
            onDateSelected={(d) => {
              setOpen(false)
              onChange(timeString(d.getHours(), d.getMinutes()))
            }}
            onDismissRequest={() => {
              setOpen(false)
            }}
          />
        </Host>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: { color: colors.text, fontSize: 15, fontFamily: fonts.mono },
})
