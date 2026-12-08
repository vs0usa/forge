import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, StyleSheet, View } from "react-native"
import type { Workout } from "@/lib/types"
import { Chip, Row, Section, T } from "@/components/ui"
import { useT } from "@/i18n"
import { WEEK_ORDER } from "@/lib/format"
import { useStore } from "@/lib/store"
import { useTodayKey } from "@/lib/useToday"
import { colors } from "@/theme"

/** Which workout falls on which weekday; a day opens a picker inline. */
export function WeekSchedule({
  workouts,
  schedule,
  editingDay,
  onEditDay,
}: {
  workouts: Workout[]
  schedule: Record<string, string | null>
  editingDay: number | null
  onEditDay: (day: number | null) => void
}) {
  const t = useT()
  const setScheduleDay = useStore((s) => s.setScheduleDay)
  const todayJs = new Date(`${useTodayKey()}T12:00:00`).getDay()

  return (
    <Section title={t.workouts.week}>
      {WEEK_ORDER.map((d) => {
        const w = workouts.find((x) => x.id === schedule[String(d)])
        const open = editingDay === d

        return (
          <View key={d} style={styles.divider}>
            <Pressable
              onPress={() => {
                onEditDay(open ? null : d)
              }}
              style={({ pressed }) => [styles.dayRow, pressed && { opacity: 0.6 }]}
            >
              <T
                style={[
                  { width: 100 },
                  d === todayJs ? { fontWeight: "700" } : { color: colors.muted },
                ]}
              >
                {t.dates.dayNames[d]}
              </T>
              <Row style={{ flex: 1, gap: 8 }}>
                {w ? (
                  <>
                    <View style={[styles.dot, { backgroundColor: w.color }]} />
                    <T style={{ fontWeight: "600", flexShrink: 1 }} numberOfLines={1}>
                      {w.name || t.workouts.untitled}
                    </T>
                  </>
                ) : (
                  <T style={{ color: colors.faint }}>{t.workouts.rest}</T>
                )}
              </Row>
              <Ionicons
                name={open ? "chevron-up" : "chevron-down"}
                size={16}
                color={colors.faint}
              />
            </Pressable>
            {open && (
              <View style={styles.dayPicker}>
                <Chip
                  label={t.workouts.rest}
                  active={!w}
                  onPress={() => {
                    setScheduleDay(d, null)
                    onEditDay(null)
                  }}
                />
                {workouts.map((x) => (
                  <Chip
                    key={x.id}
                    label={x.name || t.workouts.untitled}
                    active={w?.id === x.id}
                    onPress={() => {
                      setScheduleDay(d, x.id)
                      onEditDay(null)
                    }}
                  />
                ))}
              </View>
            )}
          </View>
        )
      })}
    </Section>
  )
}

const styles = StyleSheet.create({
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  dayRow: { flexDirection: "row", alignItems: "center", minHeight: 52, paddingVertical: 12 },
  dayPicker: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingBottom: 16 },
  dot: { width: 8, height: 8, borderRadius: 4 },
})
