import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { useRef, useState } from "react"
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native"
import type { DayPlan } from "@/lib/onboarding"
import { Button, Chip, IconButton, Input, Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { exerciseLabel, findExercise } from "@/lib/exercises"
import { WEEK_ORDER } from "@/lib/format"
import { daysToPlan, isDayPlanned } from "@/lib/onboarding"
import { useStore } from "@/lib/store"
import { colors, radius, spacing } from "@/theme"
import type { Draft } from "./draft"
import { StepHeader } from "./shared"

/** The workout of one day: its name and the exercises picked in the library. */
function DayWorkout({ day, workoutId }: { day: number; workoutId: string }) {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const custom = useStore((s) => s.customExercises)
  const workout = useStore((s) => s.workouts.find((w) => w.id === workoutId))
  const updateWorkout = useStore((s) => s.updateWorkout)
  const remove = useStore((s) => s.removeWorkoutExercise)
  const exercises = workout?.exercises ?? []

  return (
    <>
      <Input
        value={workout?.name ?? ""}
        onChangeText={(name) => {
          updateWorkout(workoutId, { name: name.slice(0, 40) })
        }}
        maxLength={40}
        placeholder={t.dates.dayNames[day]}
        accessibilityLabel={t.onboarding.workoutName}
        returnKeyType="done"
        style={{ backgroundColor: colors.cardAlt, marginTop: spacing.md }}
      />
      <View style={{ marginTop: spacing.md }}>
        {exercises.length === 0 ? (
          <T v="small">{t.onboarding.noExercises}</T>
        ) : (
          exercises.map((e) => {
            const ex = findExercise(e.exerciseId, custom)

            return (
              <Row key={e.uid} style={{ minHeight: 40, gap: spacing.sm }}>
                <T style={{ flex: 1 }} numberOfLines={1}>
                  {ex ? exerciseLabel(ex, locale) : e.exerciseId}
                </T>
                <IconButton
                  icon="close"
                  size={18}
                  color={colors.faint}
                  label={t.common.remove}
                  onPress={() => {
                    remove(workoutId, e.uid)
                  }}
                />
              </Row>
            )
          })
        )}
      </View>
      <Button
        small
        variant={exercises.length === 0 ? "primary" : "secondary"}
        icon="add"
        title={exercises.length === 0 ? t.onboarding.addExercises : t.onboarding.addMore}
        onPress={() => {
          router.push({ pathname: "/picker", params: { target: workoutId } })
        }}
        style={{ marginTop: spacing.md, alignSelf: "flex-start" }}
      />
    </>
  )
}

/** One day of the week: collapsed, its plan in a line; open, the rest / workout choice. */
function DayCard({
  day,
  plan,
  open,
  onToggle,
  onPlan,
  onLayout,
}: {
  day: number
  plan: DayPlan | undefined
  open: boolean
  onToggle: () => void
  onPlan: (kind: DayPlan["kind"]) => void
  onLayout: (e: LayoutChangeEvent) => void
}) {
  const t = useT()
  const workouts = useStore((s) => s.workouts)
  const workout =
    plan?.kind === "workout" ? workouts.find((w) => w.id === plan.workoutId) : undefined
  const planned = isDayPlanned(plan, workouts)
  let summary = t.onboarding.notPlanned

  if (plan?.kind === "rest") {
    summary = t.workouts.rest
  } else if (workout) {
    summary = `${workout.name.trim() || t.onboarding.workout} · ${t.onboarding.exerciseCount(workout.exercises.length)}`
  }

  return (
    <View style={[styles.card, open && styles.cardOpen]} onLayout={onLayout}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={[
          t.dates.dayNames[day],
          summary,
          planned || summary === t.onboarding.notPlanned ? null : t.onboarding.notPlanned,
        ]
          .filter(Boolean)
          .join(", ")}
        accessibilityState={{ expanded: open, checked: planned }}
        style={({ pressed }) => [styles.cardHead, pressed && { opacity: 0.6 }]}
      >
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: "700" }}>{t.dates.dayNames[day]}</T>
          <T
            v="small"
            numberOfLines={1}
            style={[{ marginTop: 2 }, plan === undefined && { color: colors.accent }]}
          >
            {summary}
          </T>
        </View>
        <Ionicons
          name={planned ? "checkmark-circle" : "ellipse-outline"}
          size={22}
          color={planned ? colors.accent : colors.faint}
        />
      </Pressable>
      {open && (
        <View style={styles.cardBody}>
          <Row style={{ gap: 6 }}>
            <Chip
              label={t.workouts.rest}
              active={plan?.kind === "rest"}
              onPress={() => {
                onPlan("rest")
              }}
            />
            <Chip
              label={t.onboarding.workout}
              active={plan?.kind === "workout"}
              onPress={() => {
                onPlan("workout")
              }}
            />
          </Row>
          {plan?.kind === "workout" && <DayWorkout day={day} workoutId={plan.workoutId} />}
        </View>
      )}
    </View>
  )
}

/** Seven slots, Monday first: each day gets its own workout, or is a rest day. */
export function WeekStep({
  draft,
  onChange,
  onReveal,
}: {
  draft: Draft
  onChange: (p: Partial<Draft>) => void
  onReveal: (y: number) => void
}) {
  const t = useT()
  const revealOpened = useRef(false)
  const [openDay, setOpenDay] = useState<number | null>(
    () => daysToPlan(draft.week, useStore.getState().workouts)[0] ?? null,
  )
  const plan = (day: number, kind: DayPlan["kind"]) => {
    const current = draft.week[day]

    if (current?.kind === kind) {
      return
    }

    const st = useStore.getState()

    if (current?.kind === "workout") {
      st.deleteWorkout(current.workoutId)
    }

    const next: DayPlan = kind === "rest" ? { kind } : { kind, workoutId: st.createWorkout() }
    const week = { ...draft.week, [day]: next }

    onChange({ week })

    // a rest day needs nothing more: move on to the next day to plan
    if (kind === "rest") {
      revealOpened.current = true
      setOpenDay(daysToPlan(week, st.workouts)[0] ?? null)
    }
  }

  return (
    <>
      <StepHeader title={t.onboarding.weekTitle} text={t.onboarding.weekText} />
      {WEEK_ORDER.map((d) => (
        <DayCard
          key={d}
          day={d}
          plan={draft.week[d]}
          open={openDay === d}
          onToggle={() => {
            setOpenDay(openDay === d ? null : d)
          }}
          onPlan={(kind) => {
            plan(d, kind)
          }}
          onLayout={(e) => {
            if (openDay === d && revealOpened.current) {
              revealOpened.current = false
              onReveal(e.nativeEvent.layout.y - spacing.md)
            }
          }}
        />
      ))}
    </>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  cardOpen: { borderColor: colors.accent, backgroundColor: colors.card },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  cardBody: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
})
