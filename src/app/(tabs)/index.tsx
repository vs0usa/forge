import { useRouter } from "expo-router"
import { useEffect, useState } from "react"
import { ScrollView, StyleSheet } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ActiveSessionRow } from "@/components/today/ActiveSessionRow"
import { RestDay } from "@/components/today/RestDay"
import { TodaySupplements } from "@/components/today/TodaySupplements"
import { TodayWorkout } from "@/components/today/TodayWorkout"
import { WeekStrip } from "@/components/today/WeekStrip"
import { T } from "@/components/ui"
import { useLocale } from "@/i18n"
import { dateKey, longDate } from "@/lib/format"
import { scrollInsets, tabTopPadding } from "@/lib/layout"
import { markFirstContent } from "@/lib/perf"
import { todayWorkout, useStore } from "@/lib/store"
import { useStartSession } from "@/lib/useStartSession"
import { useTodayKey } from "@/lib/useToday"
import { colors, spacing } from "@/theme"

function useClock(enabled: boolean) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = enabled
      ? setInterval(() => {
          setNow(Date.now())
        }, 1000)
      : undefined

    return () => {
      clearInterval(t)
    }
  }, [enabled])

  return now
}

export default function Today() {
  const locale = useLocale()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const workouts = useStore((s) => s.workouts)
  const schedule = useStore((s) => s.schedule)
  const sessions = useStore((s) => s.sessions)
  const active = useStore((s) => s.active)
  const supplements = useStore((s) => s.supplements)
  const intake = useStore((s) => s.intake)
  const custom = useStore((s) => s.customExercises)
  const unit = useStore((s) => s.settings.unit)
  const toggleIntake = useStore((s) => s.toggleIntake)
  const start = useStartSession()
  const now = useClock(Boolean(active))
  const [pickOther, setPickOther] = useState(false)

  useEffect(markFirstContent, [])

  const todayKey = useTodayKey()
  const today = new Date(`${todayKey}T12:00:00`)
  const workout = todayWorkout({ schedule, workouts }, today)
  const workoutDone =
    workout !== undefined &&
    sessions.some((s) => dateKey(s.startedAt) === todayKey && s.workoutId === workout.id)
  const resumes = workout !== undefined && active?.workoutId === workout.id
  const todaysSupplements = supplements.filter((s) => s.days.includes(today.getDay()))
  const taken = intake[todayKey] ?? []

  return (
    <ScrollView
      {...scrollInsets}
      style={styles.screen}
      contentContainerStyle={{
        paddingHorizontal: 22,
        paddingTop: tabTopPadding(insets.top, spacing.lg),
        paddingBottom: 48,
      }}
    >
      <T v="small" style={{ letterSpacing: 0.3 }}>
        {longDate(today, locale)}
      </T>

      {active && (
        <ActiveSessionRow
          active={active}
          now={now}
          onPress={() => {
            router.push("/session")
          }}
        />
      )}

      {workout ? (
        <TodayWorkout
          workout={workout}
          done={workoutDone}
          resumes={resumes}
          custom={custom}
          unit={unit}
          onStart={start}
        />
      ) : (
        <RestDay
          workouts={workouts}
          pickOther={pickOther}
          onPickOther={() => {
            setPickOther(true)
          }}
          onStart={start}
        />
      )}

      <WeekStrip
        today={today}
        todayKey={todayKey}
        workouts={workouts}
        schedule={schedule}
        sessions={sessions}
      />

      <TodaySupplements
        supplements={todaysSupplements}
        taken={taken}
        onToggle={(id) => {
          toggleIntake(id, todayKey)
        }}
      />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
})
