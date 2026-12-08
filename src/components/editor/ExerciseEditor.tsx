import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { Alert, Pressable, StyleSheet, Text, View } from "react-native"
import type { Exercise, SetTarget, WorkoutExercise } from "@/lib/types"
import { ExerciseAnimation } from "@/components/ExerciseAnimation"
import { Chip, IconButton, Input, Row, Stepper, T, type StepSource } from "@/components/ui"
import { useT } from "@/i18n"
import { findExercise, label } from "@/lib/exercises"
import { restLabel } from "@/lib/format"
import { useStore } from "@/lib/store"
import { colors, fonts, radius, spacing } from "@/theme"

type PatchSet = (i: number, key: keyof SetTarget, v: number, source: StepSource) => void

/** One exercise of the workout editor: header (reorder / remove), mode, rest, target sets and notes. */
export function ExerciseEditor({
  workoutId,
  item,
  index,
  count,
  unit,
}: {
  workoutId: string
  item: WorkoutExercise
  index: number
  count: number
  unit: string
}) {
  const t = useT()
  const custom = useStore((s) => s.customExercises)
  const update = useStore((s) => s.updateWorkoutExercise)
  const ex = findExercise(item.exerciseId, custom)
  const setSets = (sets: SetTarget[]) => {
    update(workoutId, item.uid, { sets })
  }
  /**
   * −/+ on the first set also updates the following sets that had the same value (quick bulk edit).
   * Typing only changes that set, so intermediate keystrokes never spread.
   */
  const patchSet: PatchSet = (i, key, v, source) => {
    if (i !== 0 || source === "type") {
      setSets(item.sets.map((s, j) => (j === i ? { ...s, [key]: v } : s)))

      return
    }

    const old = item.sets[0]?.[key]

    setSets(item.sets.map((s, j) => (j === 0 || s[key] === old ? { ...s, [key]: v } : s)))
  }

  return (
    <View style={styles.exercise}>
      <ExerciseHeader workoutId={workoutId} item={item} ex={ex} index={index} count={count} />

      <Row style={{ marginTop: spacing.md, gap: 6 }}>
        <Chip
          label={t.editor.reps}
          active={item.mode === "reps"}
          onPress={() => {
            update(workoutId, item.uid, {
              mode: "reps",
              sets: item.sets.map((s) => ({ reps: s.reps ?? 10, weight: s.weight ?? 0 })),
            })
          }}
        />
        <Chip
          label={t.editor.time}
          active={item.mode === "time"}
          onPress={() => {
            update(workoutId, item.uid, {
              mode: "time",
              sets: item.sets.map((s) => ({ duration: s.duration ?? 30, weight: s.weight })),
            })
          }}
        />
        <View style={{ flex: 1 }} />
        <View style={{ alignItems: "flex-end" }}>
          <Stepper
            compact
            integer
            value={item.rest}
            step={15}
            max={600}
            suffix={t.common.seconds}
            onChange={(rest) => {
              update(workoutId, item.uid, { rest })
            }}
            width={50}
          />
          <T v="small" style={{ fontSize: 11 }}>
            {t.editor.rest(restLabel(item.rest))}
          </T>
        </View>
      </Row>

      <Row style={styles.setHeader}>
        <T v="label" style={{ width: 30 }}>
          {t.editor.setNumber}
        </T>
        <T v="label" style={{ flex: 1, textAlign: "center" }}>
          {item.mode === "time" ? t.editor.duration : t.editor.reps}
        </T>
        <T v="label" style={{ flex: 1.2, textAlign: "center" }}>
          {item.mode === "time" ? t.editor.load : t.editor.weight}
        </T>
        <View style={{ width: 28 }} />
      </Row>
      {item.sets.map((s, i) => (
        <SetRow
          // oxlint-disable-next-line react/no-array-index-key -- sets are positional: a set's identity is its index (no id), and Stepper re-syncs its text from `value`
          key={i}
          set={s}
          index={i}
          mode={item.mode}
          unit={unit}
          canRemove={item.sets.length > 1}
          onPatch={patchSet}
          onRemove={() => {
            setSets(item.sets.filter((_, j) => j !== i))
          }}
        />
      ))}
      <Pressable
        onPress={() => {
          setSets([...item.sets, { ...(item.sets.at(-1) ?? { reps: 10, weight: 0 }) }])
        }}
        style={({ pressed }) => [styles.addSet, pressed && { opacity: 0.5 }]}
      >
        <Ionicons name="add" size={16} color={colors.muted} />
        <T v="small">{t.editor.addSet}</T>
      </Pressable>
      <Input
        value={item.notes ?? ""}
        onChangeText={(notes) => {
          update(workoutId, item.uid, { notes })
        }}
        placeholder={t.editor.notePlaceholder}
        style={{ marginTop: spacing.xs, fontSize: 14, paddingVertical: 10 }}
      />
    </View>
  )
}

/** Thumbnail, number, name / muscles, and the move up / move down / remove buttons. */
function ExerciseHeader({
  workoutId,
  item,
  ex,
  index,
  count,
}: {
  workoutId: string
  item: WorkoutExercise
  ex: Exercise | undefined
  index: number
  count: number
}) {
  const router = useRouter()
  const t = useT()
  const remove = useStore((s) => s.removeWorkoutExercise)
  const move = useStore((s) => s.moveWorkoutExercise)

  return (
    <Row style={{ gap: spacing.md }}>
      <Pressable
        onPress={() => {
          router.push(`/exercise/${encodeURIComponent(item.exerciseId)}`)
        }}
      >
        <ExerciseAnimation
          exercise={ex}
          size={48}
          animate={false}
          style={{ borderRadius: radius.sm }}
        />
      </Pressable>
      <View style={{ flex: 1 }}>
        <T style={{ fontWeight: "700" }} numberOfLines={2}>
          <Text style={styles.num}>{String(index + 1).padStart(2, "0")} </Text>
          {ex?.name ?? t.editor.deletedExercise}
        </T>
        <T v="small" numberOfLines={1}>
          {ex
            ? ex.primary.map((m) => label(t.catalog.muscles, m)).join(", ") ||
              label(t.catalog.categories, ex.category)
            : ""}
        </T>
      </View>
      <IconButton
        icon="chevron-up"
        label={t.editor.moveUp}
        size={17}
        color={colors.muted}
        disabled={index === 0}
        onPress={() => {
          move(workoutId, item.uid, -1)
        }}
      />
      <IconButton
        icon="chevron-down"
        label={t.editor.moveDown}
        size={17}
        color={colors.muted}
        disabled={index === count - 1}
        onPress={() => {
          move(workoutId, item.uid, 1)
        }}
      />
      <IconButton
        icon="trash-outline"
        label={t.common.remove}
        size={17}
        color={colors.faint}
        onPress={() => {
          Alert.alert(t.editor.removeTitle, ex?.name, [
            { text: t.common.cancel, style: "cancel" },
            {
              text: t.common.remove,
              style: "destructive",
              onPress: () => {
                remove(workoutId, item.uid)
              },
            },
          ])
        }}
      />
    </Row>
  )
}

/** One target set: reps (or duration) and weight steppers, plus the remove button. */
function SetRow({
  set: s,
  index: i,
  mode,
  unit,
  canRemove,
  onPatch,
  onRemove,
}: {
  set: SetTarget
  index: number
  mode: WorkoutExercise["mode"]
  unit: string
  canRemove: boolean
  onPatch: PatchSet
  onRemove: () => void
}) {
  const t = useT()

  return (
    <Row style={styles.setRow}>
      <Text style={[styles.num, { width: 30 }]}>{i + 1}</Text>
      <View style={{ flex: 1, alignItems: "center" }}>
        {mode === "time" ? (
          <Stepper
            compact
            integer
            value={s.duration}
            step={5}
            min={1}
            max={3600}
            suffix={t.common.seconds}
            onChange={(v, src) => {
              onPatch(i, "duration", v, src)
            }}
            width={50}
          />
        ) : (
          <Stepper
            compact
            integer
            value={s.reps}
            step={1}
            max={500}
            onChange={(v, src) => {
              onPatch(i, "reps", v, src)
            }}
            width={36}
          />
        )}
      </View>
      <View style={{ flex: 1.2, alignItems: "center" }}>
        <Stepper
          compact
          value={s.weight}
          step={unit === "lb" ? 5 : 2.5}
          max={1000}
          suffix={unit}
          onChange={(v, src) => {
            onPatch(i, "weight", v, src)
          }}
          width={58}
        />
      </View>
      <IconButton
        icon="close"
        label={t.editor.removeSet(i + 1)}
        size={15}
        color={colors.faint}
        disabled={!canRemove}
        onPress={onRemove}
        style={{ width: 28 }}
      />
    </Row>
  )
}

const styles = StyleSheet.create({
  exercise: {
    paddingVertical: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  num: { color: colors.faint, fontFamily: fonts.mono, fontSize: 12 },
  setHeader: { marginTop: spacing.md, paddingBottom: 4 },
  setRow: { paddingVertical: 4 },
  addSet: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 10,
  },
})
