import Ionicons from "@expo/vector-icons/Ionicons"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useMemo } from "react"
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native"
import type { Exercise, Session, SessionExercise } from "@/lib/types"
import { ExerciseAnimation } from "@/components/ExerciseAnimation"
import { Button, Row, Section, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { findExercise } from "@/lib/exercises"
import { clock, formatNumber, humanDuration, longDate } from "@/lib/format"
import { scrollInsets } from "@/lib/layout"
import { exerciseName } from "@/lib/sessionEngine"
import { sessionStats, useStore } from "@/lib/store"
import { colors, fonts, radius, spacing } from "@/theme"

/** Exercises of `session` whose top weight beats every earlier session (exercises never done before don't count). */
function weightRecords(session: Session | undefined, sessions: Session[]) {
  const prs = new Set<string>()

  if (!session) {
    return prs
  }

  for (const e of session.exercises) {
    const top = Math.max(0, ...e.sets.map((s) => s.weight ?? 0))

    if (top <= 0) {
      continue
    }

    let before = 0
    let seen = false

    for (const s of sessions) {
      if (s.startedAt >= session.startedAt) {
        continue
      }

      for (const x of s.exercises) {
        if (x.exerciseId !== e.exerciseId) {
          continue
        }

        seen = true

        for (const y of x.sets) {
          before = Math.max(before, y.weight ?? 0)
        }
      }
    }

    if (seen && top > before) {
      prs.add(e.exerciseId)
    }
  }

  return prs
}

/** One exercise of the session: thumbnail, name (+ PR badge) and its logged sets. */
function ExerciseDetail({
  exercise: e,
  custom,
  unit,
  isRecord,
}: {
  exercise: SessionExercise
  custom: Exercise[]
  unit: string
  isRecord: boolean
}) {
  const t = useT()
  const locale = useLocale()

  return (
    <View style={styles.exercise}>
      <Row style={{ gap: spacing.md }}>
        <ExerciseAnimation
          exercise={findExercise(e.exerciseId, custom)}
          size={40}
          animate={false}
          style={{ borderRadius: radius.sm }}
        />
        <T style={{ flex: 1, fontWeight: "600" }} numberOfLines={2}>
          {exerciseName(e, custom, locale)}
          {isRecord ? <T style={{ color: colors.warning }}>{t.summary.prBadge}</T> : null}
        </T>
      </Row>
      <View style={{ marginTop: spacing.sm, gap: 2, paddingLeft: 52 }}>
        {e.sets.map((s, i) => (
          // oxlint-disable-next-line react/no-array-index-key -- sets are positional: a logged set's identity is its index (no id), and the list is read-only here
          <Text key={i} style={styles.setLine}>
            <Text style={{ color: colors.faint }}>{i + 1} </Text>
            {t.summary.setLine(
              e.mode === "time",
              (e.mode === "time" ? s.duration : s.reps) ?? 0,
              s.weight,
              unit,
            )}
          </Text>
        ))}
      </View>
    </View>
  )
}

export default function Summary() {
  const t = useT()
  const locale = useLocale()
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>()
  const router = useRouter()
  const sessions = useStore((s) => s.sessions)
  const custom = useStore((s) => s.customExercises)
  const unit = useStore((s) => s.settings.unit)
  const deleteSession = useStore((s) => s.deleteSession)
  const session = sessions.find((s) => s.id === id)
  const records = useMemo(() => weightRecords(session, sessions), [session, sessions])
  const isFresh = fresh !== undefined && fresh !== ""

  if (!session) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.bg,
        }}
      >
        <T v="muted">{t.summary.notFound}</T>
      </View>
    )
  }

  const st = sessionStats(session)

  return (
    <>
      <Stack.Screen
        options={{ title: "", headerBackVisible: !isFresh, gestureEnabled: !isFresh }}
      />
      <ScrollView
        {...scrollInsets}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 60 }}
      >
        {isFresh ? (
          <T v="label" style={{ color: colors.accent }}>
            {t.summary.wellDone}
          </T>
        ) : null}
        <T v="display" style={{ marginTop: 4 }}>
          {session.workoutName}
        </T>
        <T v="small" style={{ marginTop: spacing.sm }}>
          {longDate(session.startedAt, locale)} · {clock(session.startedAt)}
        </T>
        <Row style={{ marginTop: spacing.xl }}>
          <Big value={humanDuration(st.duration, locale)} label={t.summary.duration} />
          <Big value={String(st.sets)} label={t.summary.sets(st.sets)} />
        </Row>
        <Row>
          <Big value={String(st.reps)} label={t.summary.reps} />
          <Big value={formatNumber(st.volume, locale)} label={t.summary.volume(unit)} />
        </Row>

        {records.size > 0 && (
          <Row style={styles.pr}>
            <Ionicons name="trophy-outline" size={18} color={colors.warning} />
            <T style={{ fontWeight: "600", flex: 1 }}>{t.summary.newRecords(records.size)}</T>
          </Row>
        )}

        <Section title={t.summary.details}>
          {session.exercises.map((e) => (
            <ExerciseDetail
              key={e.uid}
              exercise={e}
              custom={custom}
              unit={unit}
              isRecord={records.has(e.exerciseId)}
            />
          ))}
        </Section>

        {isFresh ? (
          <Button
            title={t.summary.done}
            onPress={() => {
              router.dismissTo("/")
            }}
            style={{ marginTop: spacing.xxl }}
          />
        ) : (
          <Button
            title={t.summary.deleteWorkout}
            variant="danger"
            style={{ marginTop: spacing.xxl }}
            onPress={() => {
              Alert.alert(t.summary.deleteTitle, t.summary.deleteMessage, [
                { text: t.common.cancel, style: "cancel" },
                {
                  text: t.common.delete,
                  style: "destructive",
                  onPress: () => {
                    deleteSession(session.id)
                    router.back()
                  },
                },
              ])
            }}
          />
        )}
      </ScrollView>
    </>
  )
}

function Big({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.big}>
      <Text style={styles.bigValue}>{value}</Text>
      <T v="small">{label}</T>
    </View>
  )
}

const styles = StyleSheet.create({
  big: {
    flex: 1,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  bigValue: { color: colors.text, fontFamily: fonts.mono, fontSize: 26 },
  pr: {
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: `${colors.warning}55`,
  },
  exercise: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  setLine: { color: colors.text, fontFamily: fonts.mono, fontSize: 13, lineHeight: 20 },
})
