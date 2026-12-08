import { Host, Switch } from "@expo/ui"

/** Native switch (SwiftUI on iOS via @expo/ui universal). Android uses Toggle.android.tsx. */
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
      <Switch value={value} onValueChange={onChange} disabled={disabled} />
    </Host>
  )
}
