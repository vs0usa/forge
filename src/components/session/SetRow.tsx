import Ionicons from "@expo/vector-icons/Ionicons"
import { Alert, Pressable, StyleSheet, Text, View } from "react-native"
import type { SetLog, TrackMode } from "@/lib/types"
import { Row, Stepper } from "@/components/ui"
import { useT } from "@/i18n"
import { mmss } from "@/lib/format"
import { completeSet, startTimedSet, stopTimedSet } from "@/lib/sessionEngine"
import { useStore } from "@/lib/store"
import { colors, fonts } from "@/theme"

function checkOpacity(disabled: boolean, pressed: boolean) {
  if (disabled) {
    return 0.25
  }

  return pressed ? 0.5 : 1
}

function checkIconColor(done: boolean, highlight: boolean) {
  if (done) {
    return colors.accentText
  }

  return highlight ? colors.accent : colors.muted
}

function CheckCircle({
  done = false,
  highlight = false,
  icon = "checkmark",
  label: l,
  onPress,
  disabled = false,
}: {
  done?: boolean
  highlight?: boolean
  icon?: "checkmark" | "play" | "stop"
  label: string
  onPress: () => void
  disabled?: boolean
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={l}
      style={({ pressed }) => [
        styles.check,
        highlight && { borderColor: colors.accent },
        done && { backgroundColor: colors.accent, borderColor: colors.accent },
        { opacity: checkOpacity(disabled, pressed) },
      ]}
    >
      <Ionicons
        name={icon}
        size={icon === "checkmark" ? 18 : 15}
        color={checkIconColor(done, highlight)}
      />
    </Pressable>
  )
}

type SetRowProps = {
  /** Position of the set in its exercise: a set's identity is its index. */
  index: number
  set: SetLog
  mode: TrackMode
  exIndex: number
  unit: string
  now: number
  /** End of the running timed set when it is this one, else null. */
  timedEndsAt: number | null
  /** A timed set is running (this one or another). */
  timerBusy: boolean
  isNext: boolean
  canRemove: boolean
}

/** Running chrono, or the steppers of the set (duration, or reps + weight). */
function SetInputs({ index: i, set: s, mode, exIndex, unit, now, timedEndsAt }: SetRowProps) {
  const t = useT()
  const updateSet = useStore((st) => st.updateSet)

  if (timedEndsAt !== null) {
    return (
      <View style={{ flex: 1, alignItems: "center" }}>
        <Text style={styles.timedDigits}>{mmss(Math.max(0, (timedEndsAt - now) / 1000))}</Text>
      </View>
    )
  }

  if (mode === "time") {
    return (
      <View style={[{ flex: 1, alignItems: "center" }, s.done && styles.dim]}>
        <Stepper
          compact
          integer
          value={s.duration}
          step={5}
          min={1}
          max={3600}
          suffix={t.common.seconds}
          width={56}
          onChange={(v) => {
            updateSet(exIndex, i, { duration: v })
          }}
        />
      </View>
    )
  }

  return (
    <>
      <View style={[{ flex: 1, alignItems: "center" }, s.done && styles.dim]}>
        <Stepper
          compact
          integer
          value={s.reps}
          step={1}
          max={500}
          width={36}
          onChange={(v) => {
            updateSet(exIndex, i, { reps: v })
          }}
        />
      </View>
      <View style={[{ flex: 1.2, alignItems: "center" }, s.done && styles.dim]}>
        <Stepper
          compact
          value={s.weight}
          step={unit === "lb" ? 5 : 2.5}
          max={1000}
          width={58}
          suffix={unit}
          onChange={(v) => {
            updateSet(exIndex, i, { weight: v })
          }}
        />
      </View>
    </>
  )
}

/** Stop the chrono, start it / validate (timed set not done), or toggle done. */
function SetActions({
  index: i,
  set: s,
  mode,
  exIndex,
  timedEndsAt,
  timerBusy,
  isNext,
}: SetRowProps) {
  const t = useT()
  const updateSet = useStore((st) => st.updateSet)

  if (mode === "time" && !s.done) {
    if (timedEndsAt !== null) {
      return (
        <Row style={{ gap: 6, width: 84, justifyContent: "flex-end" }}>
          <CheckCircle icon="stop" label={t.session.stop} onPress={stopTimedSet} />
        </Row>
      )
    }

    return (
      <Row style={{ gap: 6, width: 84, justifyContent: "flex-end" }}>
        <CheckCircle
          icon="play"
          label={t.session.startTimer}
          disabled={timerBusy}
          highlight={isNext}
          onPress={() => {
            void startTimedSet(exIndex, i, s.duration ?? 30)
          }}
        />
        <CheckCircle
          label={t.session.complete}
          disabled={timerBusy}
          onPress={() => {
            completeSet(exIndex, i)
          }}
        />
      </Row>
    )
  }

  return (
    <View style={{ width: mode === "time" ? 84 : 44, alignItems: "flex-end" }}>
      <CheckCircle
        done={s.done}
        highlight={isNext}
        label={s.done ? t.session.undoComplete : t.session.completeSet}
        onPress={() => {
          if (s.done) {
            updateSet(exIndex, i, { done: false, doneAt: undefined })
          } else {
            completeSet(exIndex, i)
          }
        }}
      />
    </View>
  )
}

/** One set of the current exercise: index (long press removes it), inputs, actions. */
export function SetRow(props: SetRowProps) {
  const { index: i, exIndex, isNext, canRemove } = props
  const t = useT()
  const removeSet = useStore((st) => st.removeSet)
  const confirmRemove = () => {
    if (!canRemove) {
      return
    }

    Alert.alert(t.session.deleteSetTitle(i + 1), undefined, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.common.delete,
        style: "destructive",
        onPress: () => {
          removeSet(exIndex, i)
        },
      },
    ])
  }

  return (
    <View style={styles.setRow}>
      <Pressable
        hitSlop={6}
        onLongPress={confirmRemove}
        accessibilityLabel={`${t.session.set} ${i + 1}`}
        accessibilityActions={canRemove ? [{ name: "delete", label: t.common.delete }] : undefined}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === "delete") {
            confirmRemove()
          }
        }}
        style={{ width: 28 }}
      >
        <Text style={[styles.setIdx, isNext && { color: colors.text }]}>{i + 1}</Text>
      </Pressable>

      <SetInputs {...props} />
      <SetActions {...props} />
    </View>
  )
}

const styles = StyleSheet.create({
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 60,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dim: { opacity: 0.4 },
  setIdx: { color: colors.faint, fontFamily: fonts.mono, fontSize: 14 },
  timedDigits: { color: colors.accent, fontFamily: fonts.mono, fontSize: 26 },
  check: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.faint,
    alignItems: "center",
    justifyContent: "center",
  },
})
