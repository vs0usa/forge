import Ionicons from "@expo/vector-icons/Ionicons"
import { StyleSheet, View } from "react-native"
import { GestureDetector, usePanGesture } from "react-native-gesture-handler"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated"
import type { WorkoutExercise } from "@/lib/types"
import { ExerciseAnimation } from "@/components/ExerciseAnimation"
import { T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { exerciseLabel, findExercise, label } from "@/lib/exercises"
import { tap } from "@/lib/feedback"
import { useStore } from "@/lib/store"
import { colors, radius, spacing } from "@/theme"

const ROW = 64
const TIMING = { duration: 160 }

type Positions = Record<string, number>

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** The uids ordered by their position. */
function orderOf(positions: Positions): string[] {
  const entries = Object.entries(positions)

  entries.sort((a, b) => a[1] - b[1])

  return entries.map(([uid]) => uid)
}

/** Moves `uid` to `to`, shifting the rows in between (returns a new map). */
function moveTo(positions: Positions, uid: string, to: number): Positions {
  const from = positions[uid] ?? to
  const next: Positions = {}

  for (const [u, p] of Object.entries(positions)) {
    if (u === uid) {
      next[u] = to
    } else if (from < to && p > from && p <= to) {
      next[u] = p - 1
    } else if (to < from && p >= to && p < from) {
      next[u] = p + 1
    } else {
      next[u] = p
    }
  }

  return next
}

/**
 * One draggable row. Rows are absolutely positioned from `positions`, so the list never re-lays out
 * while dragging and the drop commits without a jump. Gestures run on the JS thread (short list).
 */
function ReorderRow({
  item,
  index,
  count,
  positions,
  dragging,
  onDrag,
  onDrop,
}: {
  item: WorkoutExercise
  index: number
  count: number
  positions: SharedValue<Positions>
  dragging: SharedValue<string | null>
  onDrag: (active: boolean) => void
  onDrop: (uid: string, to: number) => void
}) {
  const t = useT()
  const locale = useLocale()
  const custom = useStore((s) => s.customExercises)
  const ex = findExercise(item.exerciseId, custom)
  const name = ex ? exerciseLabel(ex, locale) : t.editor.deletedExercise
  const start = useSharedValue(0)
  const y = useSharedValue(index * ROW)
  const pan = usePanGesture({
    runOnJS: true,
    activateAfterLongPress: 150,
    onActivate: () => {
      start.set(positions.get()[item.uid] ?? 0)
      y.set(start.get() * ROW)
      dragging.set(item.uid)
      onDrag(true)
      tap()
    },
    onUpdate: (e) => {
      y.set(start.get() * ROW + e.translationY)
      const to = clamp(Math.round(y.get() / ROW), 0, count - 1)

      if (to !== positions.get()[item.uid]) {
        positions.set(moveTo(positions.get(), item.uid, to))
      }
    },
    onFinalize: () => {
      if (dragging.get() !== item.uid) {
        return
      }

      const to = positions.get()[item.uid] ?? 0

      y.set(withTiming(to * ROW, TIMING))
      dragging.set(null)
      onDrag(false)
      onDrop(item.uid, to)
    },
  })
  const style = useAnimatedStyle(() => {
    const isDragging = dragging.get() === item.uid
    const top = isDragging ? y.get() : withTiming((positions.get()[item.uid] ?? 0) * ROW, TIMING)

    return {
      transform: [{ translateY: top }, { scale: withTiming(isDragging ? 1.03 : 1, TIMING) }],
      zIndex: isDragging ? 10 : 0,
      backgroundColor: isDragging ? colors.cardAlt : colors.bg,
    }
  })
  const move = (dir: -1 | 1) => {
    const to = clamp((positions.get()[item.uid] ?? 0) + dir, 0, count - 1)

    positions.set(moveTo(positions.get(), item.uid, to))
    onDrop(item.uid, to)
  }

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[styles.row, style]}
        accessibilityLabel={name}
        accessibilityActions={[
          { name: "moveUp", label: t.editor.moveUp },
          { name: "moveDown", label: t.editor.moveDown },
        ]}
        onAccessibilityAction={(e) => {
          move(e.nativeEvent.actionName === "moveUp" ? -1 : 1)
        }}
      >
        <ExerciseAnimation
          exercise={ex}
          size={40}
          animate={false}
          style={{ borderRadius: radius.sm }}
        />
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: "600" }} numberOfLines={1}>
            {name}
          </T>
          <T v="small" numberOfLines={1}>
            {ex ? ex.primary.map((m) => label(t.catalog.muscles, m)).join(", ") : ""}
          </T>
        </View>
        <Ionicons name="reorder-three" size={24} color={colors.muted} />
      </Animated.View>
    </GestureDetector>
  )
}

/** Hold an exercise, then drag it to its new place. Each drop is saved right away. */
export function ReorderList({
  workoutId,
  items,
  onDragChange,
}: {
  workoutId: string
  items: WorkoutExercise[]
  /** A row is being dragged: the screen should stop scrolling. */
  onDragChange: (dragging: boolean) => void
}) {
  const reorder = useStore((s) => s.reorderWorkoutExercises)
  const positions = useSharedValue<Positions>(Object.fromEntries(items.map((e, i) => [e.uid, i])))
  const dragging = useSharedValue<string | null>(null)

  return (
    <View style={{ height: items.length * ROW, marginTop: spacing.sm }}>
      {items.map((item, index) => (
        <ReorderRow
          key={item.uid}
          item={item}
          index={index}
          count={items.length}
          positions={positions}
          dragging={dragging}
          onDrag={onDragChange}
          onDrop={() => {
            reorder(workoutId, orderOf(positions.get()))
          }}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: ROW,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
})
