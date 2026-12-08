import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import type { ActiveSession, Exercise, SessionExercise } from "@/lib/types"
import { ExerciseAnimation } from "@/components/ExerciseAnimation"
import { Button, Empty, Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { findExercise, label } from "@/lib/exercises"
import { restLabel } from "@/lib/format"
import { exerciseName } from "@/lib/sessionEngine"
import { nextPending } from "@/lib/sessionLogic"
import { exerciseHistory, useStore } from "@/lib/store"
import { colors, fonts, spacing } from "@/theme"
import { ExerciseActions } from "./ExerciseActions"
import { ExerciseStrip } from "./ExerciseStrip"
import { setLabel } from "./setLabel"
import { SetRow } from "./SetRow"

/** The exercise being done; undefined when out of range (a session with no exercise). */
function currentExercise(active: ActiveSession): SessionExercise | undefined {
  return active.exercises[active.currentIndex]
}

/** The current exercise: animation, muscles, notes, last time, its sets and the actions. */
function ExerciseDetail({
  active,
  current,
  custom,
  now,
  unit,
  bottomInset,
}: {
  active: ActiveSession
  current: SessionExercise
  custom: Exercise[]
  now: number
  unit: string
  bottomInset: number
}) {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const sessions = useStore((s) => s.sessions)
  const exercise = findExercise(current.exerciseId, custom)
  const history = exerciseHistory(sessions, current.exerciseId)
  const next = nextPending(active)
  const timed = active.timedSet
  const timerRunning = Boolean(timed) || Boolean(active.restEndsAt)
  const name = exerciseName(current, custom, locale)
  // Trailing space: separates the name from the info icon.
  const title = `${name} `

  return (
    <KeyboardAwareScrollView
      bottomOffset={24}
      contentContainerStyle={{
        paddingHorizontal: 22,
        paddingBottom: bottomInset + (timerRunning ? 110 : 40),
      }}
      keyboardShouldPersistTaps="handled"
    >
      <ExerciseAnimation exercise={exercise} height={190} />
      <T v="label" style={{ marginTop: spacing.lg }}>
        {t.session.exerciseOf(
          active.currentIndex + 1,
          active.exercises.length,
          restLabel(current.rest),
        )}
      </T>
      <Pressable
        onPress={() => {
          router.push(`/exercise/${encodeURIComponent(current.exerciseId)}`)
        }}
        hitSlop={6}
      >
        <T v="h1" style={{ marginTop: 2 }}>
          {title}
          <Ionicons name="information-circle-outline" size={18} color={colors.faint} />
        </T>
      </Pressable>
      {exercise && exercise.primary.length > 0 && (
        <T v="small">{exercise.primary.map((m) => label(t.catalog.muscles, m)).join(", ")}</T>
      )}
      {current.notes !== undefined && current.notes !== "" ? (
        <T v="small" style={{ marginTop: spacing.sm, color: colors.warning }}>
          {current.notes}
        </T>
      ) : null}
      {history.last && (
        <T v="small" style={{ marginTop: spacing.sm }}>
          {t.session.lastTime}
          <Text style={{ fontFamily: fonts.mono }}>
            {history.last.sets.map((s) => setLabel(current, s, unit, t)).join("  ")}
          </Text>
        </T>
      )}

      <Row style={styles.setHead}>
        <T v="label" style={{ width: 28 }}>
          {t.session.setNumber}
        </T>
        <T v="label" style={{ flex: 1, textAlign: "center" }}>
          {current.mode === "time" ? t.session.duration : t.session.reps}
        </T>
        {current.mode === "reps" && (
          <T v="label" style={{ flex: 1.2, textAlign: "center" }}>
            {t.session.weight}
          </T>
        )}
        <View style={{ width: current.mode === "time" ? 84 : 44 }} />
      </Row>
      {current.sets.map((s, i) => (
        <SetRow
          // oxlint-disable-next-line react/no-array-index-key -- sets are positional: a set's identity is its index (no id), and the Stepper re-syncs its text from `value`
          key={i}
          index={i}
          set={s}
          mode={current.mode}
          exIndex={active.currentIndex}
          unit={unit}
          now={now}
          timedEndsAt={
            timed !== null && timed.exUid === current.uid && timed.setIndex === i
              ? timed.endsAt
              : null
          }
          timerBusy={Boolean(timed)}
          isNext={next !== null && next.exIndex === active.currentIndex && next.setIndex === i}
          canRemove={current.sets.length > 1}
        />
      ))}

      <ExerciseActions
        exIndex={active.currentIndex}
        exerciseCount={active.exercises.length}
        name={name}
      />
    </KeyboardAwareScrollView>
  )
}

/** Current exercise: animation, sets with steppers, navigation. */
export function ExerciseView({
  active,
  now,
  unit,
  bottomInset,
}: {
  active: ActiveSession
  now: number
  unit: string
  bottomInset: number
}) {
  const t = useT()
  const router = useRouter()
  const custom = useStore((s) => s.customExercises)
  const current = currentExercise(active)

  return (
    <>
      <ExerciseStrip active={active} custom={custom} />

      {current ? (
        <ExerciseDetail
          active={active}
          current={current}
          custom={custom}
          now={now}
          unit={unit}
          bottomInset={bottomInset}
        />
      ) : (
        <Empty icon="barbell-outline" title={t.session.emptyTitle} text={t.session.emptyText}>
          <Button
            title={t.session.addExercises}
            onPress={() => {
              router.push({ pathname: "/picker", params: { target: "session" } })
            }}
          />
        </Empty>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  setHead: {
    marginTop: spacing.xl,
    paddingBottom: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
})
