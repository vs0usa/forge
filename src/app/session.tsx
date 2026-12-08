import { useKeepAwake } from "expo-keep-awake"
import { useFocusEffect, useRouter } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { ActiveSession } from "@/lib/types"
import { KeyboardScreen } from "@/components/KeyboardScreen"
import { useGlass } from "@/components/native/Glass"
import { ExerciseView } from "@/components/session/ExerciseView"
import { FocusView } from "@/components/session/FocusView"
import { MiniTimerBar } from "@/components/session/MiniTimerBar"
import { SessionMenu } from "@/components/session/SessionMenu"
import { SessionTopBar } from "@/components/session/SessionTopBar"
import { Button, Empty, ProgressBar } from "@/components/ui"
import { useT } from "@/i18n"
import { onEngineEvent } from "@/lib/sessionEngine"
import { sessionStats, useStore } from "@/lib/store"
import { uiState } from "@/lib/uiState"
import { colors } from "@/theme"

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now())
    }, intervalMs)

    return () => {
      clearInterval(id)
    }
  }, [intervalMs])

  return now
}

/** The running timer: a timed set first, else a rest, else none. */
function runningTimer(active: ActiveSession) {
  if (active.timedSet) {
    return "timed"
  }

  if (active.restEndsAt !== null && active.restEndsAt !== 0) {
    return "rest"
  }

  return null
}

/** When the running timer ends (the timed set's end, else the rest's end). */
function timerEndsAt(active: ActiveSession) {
  return active.timedSet ? active.timedSet.endsAt : (active.restEndsAt ?? 0)
}

/** Hides the sets when a rest ends and shows "LET'S GO" for a moment. */
function useRestEnded(setShowSets: (show: boolean) => void) {
  const [justRested, setJustRested] = useState(false)

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined
    const off = onEngineEvent((e) => {
      if (e !== "rest-ended") {
        return
      }

      setShowSets(false)
      setJustRested(true)
      clearTimeout(t)
      t = setTimeout(() => {
        setJustRested(false)
      }, 2200)
    })

    return () => {
      off()
      clearTimeout(t)
    }
  }, [setShowSets])

  return justRested
}

function SessionScreenContent() {
  useKeepAwake()
  const t = useT()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const glass = useGlass()
  const active = useStore((s) => s.active)
  const unit = useStore((s) => s.settings.unit)
  const now = useNow(250)
  const [menu, setMenu] = useState(false)
  const [showSets, setShowSets] = useState(false)
  const justRested = useRestEnded(setShowSets)
  const [openedWithSession] = useState(() => Boolean(useStore.getState().active))

  useFocusEffect(
    useCallback(() => {
      uiState.sessionFocused = true

      return () => {
        uiState.sessionFocused = false
      }
    }, []),
  )

  // Just finished / abandoned: the screen is being replaced, don't flash the empty state.
  if (!active && openedWithSession) {
    return <View style={styles.screen} />
  }

  if (!active) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 40 }]}>
        <Empty icon="checkmark-done" title={t.session.noActive}>
          <Button
            title={t.common.back}
            variant="secondary"
            onPress={() => {
              router.back()
            }}
          />
        </Empty>
      </View>
    )
  }

  const stats = sessionStats(active)
  const totalSets = active.exercises.reduce((n, e) => n + e.sets.length, 0)
  const timer = runningTimer(active)
  const focus = (timer !== null && !showSets) || (justRested && timer === null)

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <SessionTopBar
        workoutName={active.workoutName}
        elapsedMs={now - active.startedAt}
        glass={glass}
        onMenu={() => {
          setMenu(true)
        }}
      />
      <View style={{ paddingHorizontal: 22 }}>
        <ProgressBar value={totalSets ? stats.sets / totalSets : 0} />
      </View>

      {focus ? (
        <FocusView
          active={active}
          now={now}
          unit={unit}
          justRested={justRested && timer === null}
          onShowSets={() => {
            setShowSets(true)
          }}
          bottomInset={insets.bottom}
        />
      ) : (
        <ExerciseView active={active} now={now} unit={unit} bottomInset={insets.bottom} />
      )}

      {/* Compact timer bar when the sets are shown during a rest / timed set */}
      {timer !== null && !focus && (
        <MiniTimerBar
          timer={timer}
          endsAt={timerEndsAt(active)}
          now={now}
          glass={glass}
          bottomInset={insets.bottom}
          onExpand={() => {
            setShowSets(false)
          }}
        />
      )}

      <SessionMenu
        active={active}
        visible={menu}
        onClose={() => {
          setMenu(false)
        }}
        onStartRest={() => {
          setShowSets(false)
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
})

export default function SessionScreen() {
  return (
    <KeyboardScreen>
      <SessionScreenContent />
    </KeyboardScreen>
  )
}
