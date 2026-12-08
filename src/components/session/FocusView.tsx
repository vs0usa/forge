import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, StyleSheet, Text, View } from "react-native"
import type { ActiveSession } from "@/lib/types"
import { Glass, GlassGroup, useGlass } from "@/components/native/Glass"
import { ProgressRing } from "@/components/ProgressRing"
import { Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { mmss } from "@/lib/format"
import { adjustRest, completeSet, exerciseName, stopRest, stopTimedSet } from "@/lib/sessionEngine"
import { nextPending } from "@/lib/sessionLogic"
import { useStore } from "@/lib/store"
import { colors, fonts, spacing } from "@/theme"
import { setLabel } from "./setLabel"

/** Seconds left on the running timed set, else on the rest, else 0. */
function remainingSeconds(active: ActiveSession, now: number) {
  if (active.timedSet) {
    return (active.timedSet.endsAt - now) / 1000
  }

  if (active.restEndsAt !== null && active.restEndsAt !== 0) {
    return (active.restEndsAt - now) / 1000
  }

  return 0
}

function FocusButton({
  label: l,
  onPress,
  primary = false,
}: {
  label: string
  onPress: () => void
  primary?: boolean
}) {
  const glass = useGlass()
  const text = (
    <Text
      style={[
        styles.focusBtnText,
        primary && { color: colors.accentText, fontFamily: fonts.mono, fontWeight: "800" },
      ]}
    >
      {l}
    </Text>
  )

  if (glass) {
    return (
      <Glass interactive tint={primary ? colors.accent : undefined} style={styles.focusGlass}>
        <Pressable onPress={onPress} accessibilityRole="button" style={styles.focusGlassInner}>
          {text}
        </Pressable>
      </Glass>
    )
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.focusBtn,
        primary && styles.focusBtnPrimary,
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text
        style={[
          styles.focusBtnText,
          primary && { color: colors.accentText, fontFamily: fonts.mono, fontWeight: "800" },
        ]}
      >
        {l}
      </Text>
    </Pressable>
  )
}

/** Timed set: STOP / DONE. Just rested: SHOW SETS. Rest: −15 / +15 / SKIP. */
function FocusButtons({
  active,
  remaining,
  justRested,
  onShowSets,
}: {
  active: ActiveSession
  remaining: number
  justRested: boolean
  onShowSets: () => void
}) {
  const t = useT()
  const timed = active.timedSet

  if (timed) {
    return (
      <>
        <FocusButton label={t.session.stopUpper} onPress={stopTimedSet} />
        <FocusButton
          label={t.session.completeUpper}
          primary
          onPress={() => {
            const exIndex = active.exercises.findIndex((e) => e.uid === timed.exUid)

            stopTimedSet()

            if (exIndex >= 0) {
              completeSet(exIndex, timed.setIndex, {
                duration: Math.round(timed.total - Math.max(0, remaining)) || timed.total,
              })
            }
          }}
        />
      </>
    )
  }

  if (justRested) {
    return <FocusButton label={t.session.showSetsUpper} primary onPress={onShowSets} />
  }

  return (
    <>
      <FocusButton
        label="−15"
        onPress={() => {
          adjustRest(-15)
        }}
      />
      <FocusButton
        label="+15"
        onPress={() => {
          adjustRest(15)
        }}
      />
      <FocusButton label={t.session.skipUpper} primary onPress={stopRest} />
    </>
  )
}

/** Full-screen timer: ring + mono digits, what's next, and −15 / +15 / SKIP. */
export function FocusView({
  active,
  now,
  unit,
  justRested,
  onShowSets,
  bottomInset,
}: {
  active: ActiveSession
  now: number
  unit: string
  justRested: boolean
  onShowSets: () => void
  bottomInset: number
}) {
  const t = useT()
  const locale = useLocale()
  const custom = useStore((s) => s.customExercises)
  const timed = active.timedSet
  const timedEx = timed ? active.exercises.find((e) => e.uid === timed.exUid) : undefined
  const remaining = remainingSeconds(active, now)
  const total = timed ? timed.total : active.restTotal
  const progress = total > 0 ? Math.max(0, remaining) / total : 0
  const next = nextPending(active)
  const nextEx = next ? active.exercises[next.exIndex] : undefined
  const urgent = remaining > 0 && remaining <= 3

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ProgressRing size={250} stroke={5} progress={justRested ? 1 : progress}>
          {justRested ? (
            <Text style={[styles.ringLabel, { color: colors.accent, fontSize: 13 }]}>
              {t.session.letsGo}
            </Text>
          ) : (
            <>
              <Text style={[styles.ringTime, urgent && { color: colors.accent }]}>
                {mmss(Math.max(0, remaining))}
              </Text>
              <Text style={styles.ringLabel}>
                {timed ? t.session.setInProgress : t.session.restUpper}
              </Text>
            </>
          )}
        </ProgressRing>
        {timed && timedEx && (
          <Pressable
            onPress={onShowSets}
            hitSlop={8}
            style={{ marginTop: spacing.xl, paddingHorizontal: 22, alignItems: "center" }}
          >
            <T v="h3" style={{ textAlign: "center" }} numberOfLines={2}>
              {t.session.exerciseSet(exerciseName(timedEx, custom, locale), timed.setIndex + 1)}
            </T>
            <T v="small" style={{ marginTop: 4 }}>
              {t.session.showSets}
            </T>
          </Pressable>
        )}
      </View>

      {!timed && (
        <Pressable
          onPress={onShowSets}
          style={({ pressed }) => [styles.next, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.nextLabel}>
            {nextEx ? t.session.nextUpper : t.session.finishedUpper}
          </Text>
          <Row style={{ marginTop: 4, gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <T v="h2" numberOfLines={1}>
                {nextEx ? exerciseName(nextEx, custom, locale) : t.session.allSetsDone}
              </T>
              {nextEx && next ? (
                <Text style={styles.nextSet}>
                  {t.session.nextSet(
                    next.setIndex + 1,
                    nextEx.sets.length,
                    setLabel(nextEx, nextEx.sets[next.setIndex], unit, t),
                  )}
                </Text>
              ) : null}
            </View>
            <Ionicons name="create-outline" size={18} color={colors.muted} />
          </Row>
        </Pressable>
      )}

      <GlassGroup
        spacing={8}
        style={[
          styles.focusBtns,
          { flexDirection: "row", alignItems: "center", paddingBottom: bottomInset + 18 },
        ]}
      >
        <FocusButtons
          active={active}
          remaining={remaining}
          justRested={justRested}
          onShowSets={onShowSets}
        />
      </GlassGroup>
    </View>
  )
}

const styles = StyleSheet.create({
  ringTime: { color: colors.text, fontFamily: fonts.monoLight, fontSize: 64, letterSpacing: -2 },
  ringLabel: {
    color: colors.muted,
    fontSize: 11,
    letterSpacing: 2.5,
    marginTop: 4,
    fontWeight: "600",
  },
  next: {
    marginHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  nextLabel: { color: colors.faint, fontSize: 11, letterSpacing: 2, fontWeight: "700" },
  nextSet: { color: colors.accent, fontFamily: fonts.mono, fontSize: 14, marginTop: 4 },
  focusBtns: { gap: 8, paddingHorizontal: 22 },
  focusBtn: {
    flex: 1,
    height: 52,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#2A2B30",
    alignItems: "center",
    justifyContent: "center",
  },
  focusGlass: { flex: 1, height: 54, borderRadius: 27 },
  focusGlassInner: { flex: 1, alignItems: "center", justifyContent: "center" },
  focusBtnPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
  focusBtnText: { color: colors.text, fontFamily: fonts.mono, fontSize: 14, letterSpacing: 1 },
})
