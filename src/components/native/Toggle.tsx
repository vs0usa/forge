import { Host, Switch } from "@expo/ui"
import { accessibilityLabel } from "@expo/ui/swift-ui/modifiers"

/** Native switch (SwiftUI on iOS via @expo/ui universal). Android uses Toggle.android.tsx. */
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
        onValueChange={onChange}
        disabled={disabled}
        modifiers={[accessibilityLabel(label)]}
      />
    </Host>
  )
}
