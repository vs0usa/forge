import Ionicons from "@expo/vector-icons/Ionicons"
import { StyleSheet, Text, View } from "react-native"
import type { exerciseHistory } from "@/lib/store"
import type { Exercise, SetLog } from "@/lib/types"
import { ExerciseAnimation } from "@/components/ExerciseAnimation"
import { IconButton, Row, Section, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { label } from "@/lib/exercises"
import { shortDate } from "@/lib/format"
import { colors, fonts, radius, spacing } from "@/theme"

type History = ReturnType<typeof exerciseHistory>

/** Looping demo frames, with a play / pause overlay when there is more than one frame. */
export function ExerciseHero({
  ex,
  playing,
  onTogglePlaying,
}: {
  ex: Exercise
  playing: boolean
  onTogglePlaying: () => void
}) {
  const t = useT()

  return (
    <View>
      <ExerciseAnimation exercise={ex} height={280} animate={playing} />
      {ex.frames > 1 && (
        <IconButton
          icon={playing ? "pause" : "play"}
          label={playing ? t.exercise.pause : t.exercise.play}
          color="#fff"
          bg="rgba(0,0,0,0.55)"
          onPress={onTogglePlaying}
          style={{ position: "absolute", right: 10, bottom: 10, width: 36, height: 36 }}
        />
      )}
    </View>
  )
}

export function Tag({ text, strong }: { text: string; strong?: boolean }) {
  const isStrong = strong === true

  return (
    <View style={[styles.tag, isStrong && { borderColor: colors.text }]}>
      <T v="small" style={{ color: isStrong ? colors.text : colors.muted, fontWeight: "600" }}>
        {text}
      </T>
    </View>
  )
}

function StatCard({ value, label: l }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Row style={{ gap: 6 }}>
        <Ionicons name="trophy-outline" size={13} color={colors.warning} />
        <Text style={styles.statValue}>{value}</Text>
      </Row>
      <T v="small">{l}</T>
    </View>
  )
}

export function MusclesSection({ ex }: { ex: Exercise }) {
  const t = useT()

  return (
    <Section title={t.exercise.muscles}>
      <Row style={{ gap: 6, flexWrap: "wrap" }}>
        {ex.primary.map((m) => (
          <Tag key={m} text={label(t.catalog.muscles, m)} strong />
        ))}
        {ex.secondary.map((m) => (
          <Tag key={m} text={label(t.catalog.muscles, m)} />
        ))}
      </Row>
      {ex.secondary.length > 0 && (
        <T v="small" style={{ marginTop: 8 }}>
          {t.exercise.primaryHint}
        </T>
      )}
    </Section>
  )
}

/** "30s", "8×60kg" or "8" (no weight) for one logged set. */
function setSummary(s: SetLog, unit: string) {
  if (s.duration !== undefined && s.duration !== 0) {
    return `${s.duration}s`
  }

  return `${s.reps ?? 0}${s.weight !== undefined && s.weight !== 0 ? `×${s.weight}${unit}` : ""}`
}

/** Personal records and the last time the exercise was done (only rendered when there is history). */
export function PerfSection({ hist, unit }: { hist: History; unit: string }) {
  const t = useT()
  const locale = useLocale()

  return (
    <Section title={t.exercise.myStats}>
      <Row>
        {hist.bestWeight > 0 && (
          <StatCard value={`${hist.bestWeight} ${unit}`} label={t.exercise.bestWeight} />
        )}
        {hist.bestReps > 0 && <StatCard value={`${hist.bestReps}`} label={t.exercise.bestReps} />}
        {hist.bestDuration > 0 && (
          <StatCard
            value={`${hist.bestDuration} ${t.common.seconds}`}
            label={t.exercise.bestDuration}
          />
        )}
      </Row>
      {hist.last && (
        <View style={{ marginTop: spacing.md }}>
          <T v="small">{t.exercise.lastTime(shortDate(hist.last.date, locale))}</T>
          <T style={{ marginTop: 4, fontFamily: fonts.mono, fontSize: 14 }}>
            {hist.last.sets.map((s) => setSummary(s, unit)).join("  ·  ")}
          </T>
        </View>
      )}
    </Section>
  )
}

export function InstructionsSection({ instructions }: { instructions: string[] }) {
  const t = useT()

  return (
    <Section title={t.exercise.instructions}>
      <View style={{ gap: spacing.md }}>
        {instructions.map((step, i) => (
          // oxlint-disable-next-line react/no-array-index-key -- read-only ordered steps: the step number is the index and step texts can repeat (custom exercises)
          <Row key={i} style={{ alignItems: "flex-start", gap: spacing.md }}>
            <Text style={styles.stepNum}>{String(i + 1).padStart(2, "0")}</Text>
            <T style={{ flex: 1, lineHeight: 22, color: "#C9CBD1" }}>{step}</T>
          </Row>
        ))}
      </View>
    </Section>
  )
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stat: {
    flex: 1,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  statValue: { color: colors.text, fontFamily: fonts.mono, fontSize: 20 },
  stepNum: { color: colors.faint, fontFamily: fonts.mono, fontSize: 12, width: 22, marginTop: 3 },
})
