import Ionicons from "@expo/vector-icons/Ionicons"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useEffect, useRef } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import type { Workout } from "@/lib/types"
import { ExerciseEditor } from "@/components/editor/ExerciseEditor"
import { KeyboardScreen } from "@/components/KeyboardScreen"
import { GestureScreen } from "@/components/SwipeToDelete"
import { Button, Chip, Input, Row, Section, T } from "@/components/ui"
import { getT, useT } from "@/i18n"
import { WEEK_ORDER } from "@/lib/format"
import { IOS, scrollInsets } from "@/lib/layout"
import { estimateWorkoutMinutes, useStore } from "@/lib/store"
import { useStartSession } from "@/lib/useStartSession"
import { colors, spacing, workoutColors } from "@/theme"

/** On leave: delete a new workout left empty and unnamed, or give an unnamed one a default name. */
function useAbandonedWorkoutCleanup(id: string, isNew: boolean) {
  const idRef = useRef(id)

  useEffect(() => {
    const wid = idRef.current

    return () => {
      const st = useStore.getState()
      const w = st.workouts.find((x) => x.id === wid)

      if (!w) {
        return
      }

      if (!w.name.trim() && w.exercises.length === 0 && isNew) {
        st.deleteWorkout(wid)
      } else if (!w.name.trim()) {
        st.updateWorkout(wid, { name: getT().editor.defaultName })
      }
    }
  }, [isNew])
}

/** Android header pill, "Start" or "Save" (iOS uses a native toolbar button instead). */
function HeaderActionButton({
  title,
  icon,
  disabled,
  onPress,
}: {
  title: string
  icon: "play" | "checkmark"
  disabled: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      style={({ pressed }) => [styles.startBtn, { opacity: startOpacity(disabled, pressed) }]}
    >
      <Ionicons name={icon} size={icon === "play" ? 13 : 15} color={colors.accentText} />
      <Text style={styles.startText}>{title}</Text>
    </Pressable>
  )
}

function startOpacity(disabled: boolean, pressed: boolean) {
  if (disabled) {
    return 0.3
  }

  return pressed ? 0.6 : 1
}

function ColorPicker({ workout }: { workout: Workout }) {
  const t = useT()
  const updateWorkout = useStore((s) => s.updateWorkout)

  return (
    <Row style={{ gap: 12, marginTop: spacing.lg }}>
      {workoutColors.map((c, i) => (
        <Pressable
          key={c}
          accessibilityRole="button"
          accessibilityLabel={t.editor.color(t.common.colorNames[i] ?? c)}
          accessibilityState={{ selected: workout.color === c }}
          onPress={() => {
            updateWorkout(workout.id, { color: c })
          }}
          hitSlop={4}
          style={[styles.color, { backgroundColor: c }, workout.color === c && styles.colorActive]}
        />
      ))}
    </Row>
  )
}

/** Week days this workout is scheduled on; a day taken by another workout is drawn dashed. */
function DaysSection({ workoutId }: { workoutId: string }) {
  const t = useT()
  const schedule = useStore((s) => s.schedule)
  const setScheduleDay = useStore((s) => s.setScheduleDay)
  const days = new Set(WEEK_ORDER.filter((d) => schedule[String(d)] === workoutId))

  return (
    <Section title={t.editor.days}>
      <Row style={{ gap: 6, flexWrap: "wrap" }}>
        {WEEK_ORDER.map((d) => {
          const on = days.has(d)
          const other = !on && (schedule[String(d)] ?? "") !== ""

          return (
            <Chip
              key={d}
              label={t.dates.dayShort[d] ?? ""}
              active={on}
              style={other ? { borderStyle: "dashed" } : null}
              onPress={() => {
                setScheduleDay(d, on ? null : workoutId)
              }}
            />
          )
        })}
      </Row>
      <T v="small" style={{ marginTop: 8 }}>
        {t.editor.daysHint}
      </T>
    </Section>
  )
}

/**
 * A workout being created is usually for later: its header action saves (the edits are already stored)
 * and closes. An existing one can be started right away.
 */
function useHeaderAction(id: string, isNew: boolean, empty: boolean) {
  const router = useRouter()
  const t = useT()
  const start = useStartSession()

  return isNew
    ? {
        title: t.common.save,
        icon: "checkmark" as const,
        disabled: false,
        run: () => {
          router.back()
        },
      }
    : {
        title: t.common.start,
        icon: "play" as const,
        disabled: empty,
        run: () => {
          start(id)
        },
      }
}

function WorkoutEditorContent() {
  const { id, isNew } = useLocalSearchParams<{ id: string; isNew?: string }>()
  const router = useRouter()
  const t = useT()
  const workout = useStore((s) => s.workouts.find((w) => w.id === id))
  const updateWorkout = useStore((s) => s.updateWorkout)
  const unit = useStore((s) => s.settings.unit)
  const isNewWorkout = isNew !== undefined && isNew !== ""

  // Clean up abandoned new workouts / give a default name.
  useAbandonedWorkoutCleanup(id, isNewWorkout)

  const action = useHeaderAction(id, isNewWorkout, (workout?.exercises.length ?? 0) === 0)

  if (!workout) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.bg,
        }}
      >
        <T v="muted">{t.editor.notFound}</T>
      </View>
    )
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
          // iOS uses the native toolbar below (prominent Liquid Glass button)
          headerRight: IOS
            ? undefined
            : // oxlint-disable-next-line react/no-unstable-nested-components -- headerRight is a render callback React Navigation calls as a function, not a component type: nothing remounts
              () => (
                <HeaderActionButton
                  title={action.title}
                  icon={action.icon}
                  disabled={action.disabled}
                  onPress={action.run}
                />
              ),
        }}
      />
      {IOS ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            variant="prominent"
            tintColor={colors.accent}
            disabled={action.disabled}
            style={{ color: colors.accentText, fontWeight: "700" }}
            onPress={action.run}
          >
            {action.title}
          </Stack.Toolbar.Button>
        </Stack.Toolbar>
      ) : null}
      <KeyboardAwareScrollView
        {...scrollInsets}
        bottomOffset={30}
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
      >
        <Input
          value={workout.name}
          onChangeText={(name) => {
            updateWorkout(workout.id, { name: name.slice(0, 40) })
          }}
          placeholder={t.editor.namePlaceholder}
          autoFocus={isNewWorkout}
          maxLength={40}
          style={styles.title}
        />
        <Input
          value={workout.notes ?? ""}
          onChangeText={(notes) => {
            updateWorkout(workout.id, { notes })
          }}
          placeholder={t.editor.notesPlaceholder}
          style={{ marginTop: spacing.sm }}
        />

        <ColorPicker workout={workout} />

        <DaysSection workoutId={workout.id} />

        <Section title={t.editor.exercises(estimateWorkoutMinutes(workout))}>
          {workout.exercises.map((e, i) => (
            <ExerciseEditor
              key={e.uid}
              workoutId={workout.id}
              item={e}
              index={i}
              count={workout.exercises.length}
              unit={unit}
            />
          ))}
          <Button
            title={t.editor.addExercises}
            icon="add"
            variant={workout.exercises.length > 0 ? "secondary" : "primary"}
            onPress={() => {
              router.push({ pathname: "/picker", params: { target: workout.id } })
            }}
            style={{ marginTop: spacing.lg }}
          />
        </Section>
      </KeyboardAwareScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  title: {
    fontSize: 26,
    fontWeight: "800",
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    letterSpacing: -0.5,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
  },
  startText: { color: colors.accentText, fontWeight: "700", fontSize: 14 },
  color: { width: 26, height: 26, borderRadius: 13 },
  colorActive: {
    borderWidth: 2,
    borderColor: colors.bg,
    outlineWidth: 2,
    outlineColor: colors.text,
  },
})

export default function WorkoutEditor() {
  return (
    <KeyboardScreen>
      <GestureScreen>
        <WorkoutEditorContent />
      </GestureScreen>
    </KeyboardScreen>
  )
}
