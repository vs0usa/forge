import { useRouter } from "expo-router"
import { Pressable, StyleSheet, View } from "react-native"
import type { Messages } from "@/i18n/core"
import { Toggle } from "@/components/native/Toggle"
import { Section, T, TextAction } from "@/components/ui"
import { useT } from "@/i18n"
import { WEEK_ORDER } from "@/lib/format"
import { useStore } from "@/lib/store"
import { settingsStyles } from "./styles"

function daysLabel(days: number[], t: Messages) {
  if (days.length === 7) {
    return t.settings.supplements.everyDay
  }

  if (days.length === 0) {
    return t.settings.supplements.noDay
  }

  return WEEK_ORDER.filter((d) => days.includes(d))
    .map((d) => t.dates.dayLetter[d])
    .join(" ")
}

/** Supplement reminders: open one to edit it, toggle it on / off inline. */
export function SupplementReminders() {
  const t = useT()
  const router = useRouter()
  const supplements = useStore((s) => s.supplements)
  const upsertSupplement = useStore((s) => s.upsertSupplement)

  return (
    <Section
      title={t.settings.supplements.title}
      action={
        <TextAction
          label={t.settings.supplements.add}
          onPress={() => {
            router.push("/supplement/new")
          }}
        />
      }
    >
      {supplements.length === 0 && (
        <T v="muted" style={{ paddingVertical: 12 }}>
          {t.settings.supplements.empty}
        </T>
      )}
      {supplements.map((s) => (
        <Pressable
          key={s.id}
          onPress={() => {
            router.push({ pathname: "/supplement/[id]", params: { id: s.id } })
          }}
          style={({ pressed }) => [settingsStyles.row, pressed && { opacity: 0.6 }]}
        >
          <View style={[styles.dot, { backgroundColor: s.color }]} />
          <View style={{ flex: 1 }}>
            <T style={{ fontWeight: "600" }} numberOfLines={1}>
              {s.name}
              {s.dose ? <T v="small"> · {s.dose}</T> : null}
            </T>
            <T v="small">
              {s.times.join(", ")} · {daysLabel(s.days, t)}
            </T>
          </View>
          <Toggle
            value={s.enabled}
            label={s.name}
            onChange={(enabled) => {
              upsertSupplement({ ...s, enabled })
            }}
          />
        </Pressable>
      ))}
    </Section>
  )
}

const styles = StyleSheet.create({
  dot: { width: 8, height: 8, borderRadius: 4 },
})
