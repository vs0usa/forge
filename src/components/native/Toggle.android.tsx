import { Host, Switch } from "@expo/ui/jetpack-compose"
import { semantics } from "@expo/ui/jetpack-compose/modifiers"
import { colors } from "@/theme"

/** Material 3 switch (Jetpack Compose via @expo/ui), themed lime on black. */
export function Toggle({
  value,
  onChange,
  disabled,
  label,
}: {
  value: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  label: string
}) {
  return (
    <Host matchContents colorScheme="dark">
      <Switch
        value={value}
        enabled={disabled !== true}
        onCheckedChange={onChange}
        modifiers={[semantics({ contentDescription: label })]}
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
