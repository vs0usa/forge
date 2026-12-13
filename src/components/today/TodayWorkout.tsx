import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { Pressable, StyleSheet, View } from "react-native"
import type { Messages } from "@/i18n/core"
import type { Exercise, SetTarget, Workout, WorkoutExercise } from "@/lib/types"
import { Button, Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { exerciseName } from "@/lib/sessionEngine"
import { estimateWorkoutMinutes } from "@/lib/store"
import { colors, fonts, spacing } from "@/theme"
import { todayStyles } from "./styles"

/** First set of an exercise: undefined when it has no set. */
function firstSet(e: WorkoutExercise): SetTarget | undefined {
  return e.sets[0]
}

/** The set has a non-zero weight. */
function hasWeight(set: SetTarget | undefined): set is SetTarget & { weight: number } {
  return set !== undefined && set.weight !== undefined && set.weight !== 0
}

/** "3×10 · 40" / "3×30s": sets × first set's target. */
function targetLabel(e: WorkoutExercise, t: Messages) {
  const first = firstSet(e)

  if (e.mode === "time") {
    return `${e.sets.length}×${first?.duration ?? 0}${t.common.seconds}`
  }

  return `${e.sets.length}×${first?.reps ?? 0}${hasWeight(first) ? ` · ${first.weight}` : ""}`
}

function startLabel(resumes: boolean, done: boolean, t: Messages) {
  if (resumes) {
    return t.today.resume
  }

  return done ? t.today.redo : t.today.start
}

/** Today's planned workout: summary, exercises and the start button. */
export function TodayWorkout({
  workout,
  done,
  resumes,
  custom,
  unit,
  onStart,
}: {
  workout: Workout
  done: boolean
  resumes: boolean
  custom: Exercise[]
  unit: string
  onStart: (workoutId: string) => void
}) {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const totalSets = workout.exercises.reduce((a, e) => a + e.sets.length, 0)

  return (
    <>
      <Row style={{ marginTop: spacing.xl, alignItems: "flex-end", gap: spacing.md }}>
        <T v="display" style={{ flex: 1 }} numberOfLines={2}>
          {workout.name || t.today.untitled}
        </T>
        {done && (
          <Row style={{ gap: 4, paddingBottom: 8 }}>
            <Ionicons name="checkmark-circle" size={16} color={colors.accent} />
            <T v="small" style={{ color: colors.accent }}>
              {t.today.done}
            </T>
          </Row>
        )}
      </Row>
      {workout.exercises.length > 0 && (
        <T v="small" style={{ marginTop: spacing.sm }}>
          <T v="small" style={styles.b}>
            {workout.exercises.length}
          </T>
          {t.today.exercisesUnit(workout.exercises.length)}
          <T v="small" style={styles.b}>
            {totalSets}
          </T>
          {t.today.setsUnit(totalSets)}
          <T v="small" style={styles.b}>
            {t.today.estimate(estimateWorkoutMinutes(workout))}
          </T>
          {t.today.minutesUnit}
        </T>
      )}
      {workout.notes !== undefined && workout.notes !== "" ? (
        <T v="small" style={{ marginTop: 4 }}>
          {workout.notes}
        </T>
      ) : null}

      <View style={{ marginTop: spacing.xl }}>
        {workout.exercises.map((e, i) => (
          <Pressable
            key={e.uid}
            onPress={() => {
              router.push(`/exercise/${encodeURIComponent(e.exerciseId)}`)
            }}
            style={({ pressed }) => [todayStyles.item, pressed && { opacity: 0.5 }]}
          >
            <T style={styles.itemNum}>{String(i + 1).padStart(2, "0")}</T>
            <T style={{ flex: 1 }} numberOfLines={1}>
              {exerciseName(e, custom, locale)}
            </T>
            <T style={todayStyles.itemTarget}>{targetLabel(e, t)}</T>
          </Pressable>
        ))}
        {workout.exercises.length === 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.today.noExercises}
            onPress={() => {
              router.push({ pathname: "/workout/[id]", params: { id: workout.id } })
            }}
            style={todayStyles.item}
          >
            <T v="muted" style={{ flex: 1 }}>
              {t.today.noExercises}
            </T>
            <Ionicons name="add" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {workout.exercises.some((e) => hasWeight(firstSet(e))) ? (
        <T v="small" style={{ marginTop: 6, color: colors.faint, textAlign: "right" }}>
          {t.today.targetsLegend(unit)}
        </T>
      ) : null}

      <Button
        title={startLabel(resumes, done, t)}
        onPress={() => {
          onStart(workout.id)
        }}
        style={{ marginTop: spacing.xl }}
        disabled={workout.exercises.length === 0}
      />
    </>
  )
}

const styles = StyleSheet.create({
  b: { color: colors.text, fontWeight: "600" },
  itemNum: { color: colors.faint, fontSize: 11, fontFamily: fonts.mono, width: 18 },
})
