import { DatePicker, Host } from "@expo/ui/swift-ui"
import { timeString } from "@/lib/format"
import { pickerDate } from "./pickerDate"

/** iOS: compact SwiftUI time picker. Android uses TimeButton.android.tsx. */
export function TimeButton({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const date = pickerDate(value)

  return (
    <Host matchContents colorScheme="dark">
      <DatePicker
        selection={date}
        displayedComponents={["hourAndMinute"]}
        onDateChange={(d) => {
          onChange(timeString(d.getHours(), d.getMinutes()))
        }}
      />
    </Host>
  )
}
