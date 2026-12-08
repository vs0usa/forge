import { Host, Switch } from "@expo/ui/jetpack-compose"
import { colors } from "@/theme"

/** Material 3 switch (Jetpack Compose via @expo/ui), themed lime on black. */
export function Toggle({
  value,
  onChange,
  disabled,
}: {
  value: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <Host matchContents colorScheme="dark">
      <Switch
        value={value}
        enabled={disabled !== true}
        onCheckedChange={onChange}
        colors={{
          checkedTrackColor: colors.accent,
          checkedThumbColor: colors.accentText,
          checkedBorderColor: colors.accent,
          uncheckedTrackColor: colors.bg,
          uncheckedThumbColor: colors.faint,
          uncheckedBorderColor: colors.faint,
        }}
      />
    </Host>
  )
}
