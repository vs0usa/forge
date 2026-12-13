import { DatePicker, Host } from "@expo/ui/swift-ui"
import { useWindowDimensions } from "react-native"
import { timeString } from "@/lib/format"
import { pickerDate } from "./pickerDate"

/** iOS: compact SwiftUI time picker. Android uses TimeButton.android.tsx. */
export function TimeButton({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const date = pickerDate(value)
  const { fontScale } = useWindowDimensions()

  return (
    // the host keeps its old size when the text shrinks: remount it on a text size change
    <Host key={fontScale} matchContents colorScheme="dark">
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
