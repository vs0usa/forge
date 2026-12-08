import { StyleSheet, View } from "react-native"
import type { Session, Workout } from "@/lib/types"
import { Row, Section, T } from "@/components/ui"
import { useT } from "@/i18n"
import { WEEK_ORDER, dateKey, startOfWeek } from "@/lib/format"
import { colors } from "@/theme"

/** This week, Monday to Sunday: planned days, done days, today. */
export function WeekStrip({
  today,
  todayKey,
  workouts,
  schedule,
  sessions,
}: {
  today: Date
  todayKey: string
  workouts: Workout[]
  schedule: Record<string, string | null>
  sessions: Session[]
}) {
  const t = useT()
  const monday = startOfWeek(today)
  const week = WEEK_ORDER.map((jsDay, i) => {
    const d = new Date(monday)

    d.setDate(monday.getDate() + i)
    const key = dateKey(d)
    const w = workouts.find((x) => x.id === schedule[String(jsDay)])

    return {
      jsDay,
      key,
      workout: w,
      done: sessions.some((s) => dateKey(s.startedAt) === key),
      isToday: key === todayKey,
    }
  })

  return (
    <Section title={t.today.week}>
      <Row style={{ justifyContent: "space-between" }}>
        {week.map((d) => (
          <View key={d.key} style={{ alignItems: "center", gap: 8, width: 34 }}>
            <T style={[styles.weekLetter, d.isToday && { color: colors.text, fontWeight: "800" }]}>
              {t.dates.dayLetter[d.jsDay]}
            </T>
            <View
              style={[
                styles.weekDot,
                d.workout && { borderColor: d.isToday ? colors.text : colors.faint },
                d.done && { backgroundColor: colors.accent, borderColor: colors.accent },
                !d.workout &&
                  !d.done && {
                    width: 4,
                    height: 4,
                    borderWidth: 0,
                    backgroundColor: colors.faint,
                    marginVertical: 4,
                  },
              ]}
            />
          </View>
        ))}
      </Row>
    </Section>
  )
}

const styles = StyleSheet.create({
  weekLetter: { color: colors.faint, fontSize: 12, fontWeight: "600" },
  weekDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: "transparent" },
})
