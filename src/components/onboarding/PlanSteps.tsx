import { Pressable, StyleSheet, View } from "react-native"
import { TimeButton } from "@/components/native/TimeButton"
import { Chip, Row, T, ToggleRow } from "@/components/ui"
import { useT } from "@/i18n"
import { WEEK_ORDER } from "@/lib/format"
import { planSchedule, SUPPLEMENT_KEYS, templateWorkoutNames } from "@/lib/onboarding"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"
import type { Draft } from "./draft"
import { Field, StepHeader } from "./shared"

/** Names of the workouts the onboarding will create, in order. */
function useDraftWorkoutNames(draft: Draft): string[] {
  const t = useT()

  if (draft.program === "own") {
    return [draft.ownName.trim() || t.onboarding.ownNamePlaceholder]
  }

  return draft.program === "later"
    ? []
    : templateWorkoutNames(draft.program, t.onboarding.workoutNames)
}

/** Training days; the workouts take turns on them, previewed day by day. */
export function ScheduleStep({
  draft,
  onChange,
}: {
  draft: Draft
  onChange: (p: Partial<Draft>) => void
}) {
  const t = useT()
  const names = useDraftWorkoutNames(draft)
  const plan = planSchedule(
    names.map((_, i) => String(i)),
    draft.days,
  )
  const toggle = (day: number) => {
    onChange({
      days: draft.days.includes(day) ? draft.days.filter((d) => d !== day) : [...draft.days, day],
    })
  }

  return (
    <>
      <StepHeader title={t.onboarding.scheduleTitle} text={t.onboarding.scheduleText} />
      <Row style={{ justifyContent: "space-between" }}>
        {WEEK_ORDER.map((d) => {
          const on = draft.days.includes(d)

          return (
            <Pressable
              key={d}
              onPress={() => {
                toggle(d)
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={t.dates.dayNames[d]}
              style={({ pressed }) => [styles.day, on && styles.dayOn, pressed && { opacity: 0.6 }]}
            >
              <T style={[styles.dayText, on && { color: colors.accentText }]}>
                {t.dates.dayLetter[d]}
              </T>
            </Pressable>
          )
        })}
      </Row>
      <T v="small" style={{ marginTop: spacing.md }}>
        {draft.days.length === 0
          ? t.onboarding.noDays
          : t.onboarding.daysPerWeek(draft.days.length)}
      </T>
      <View style={{ marginTop: spacing.xl }}>
        {WEEK_ORDER.map((d) => {
          const index = plan[String(d)]

          return (
            <Row key={d} style={styles.planRow}>
              <T v="muted" style={{ width: 110 }}>
                {t.dates.dayNames[d]}
              </T>
              <T style={[{ flex: 1 }, index === null && { color: colors.faint }]} numberOfLines={1}>
                {index === null ? t.workouts.rest : (names[Number(index)] ?? t.workouts.rest)}
              </T>
            </Row>
          )
        })}
      </View>
    </>
  )
}

/** Workout-day reminder and daily supplement reminders. */
export function RemindersStep({
  draft,
  onChange,
}: {
  draft: Draft
  onChange: (p: Partial<Draft>) => void
}) {
  const t = useT()
  const reminder = useStore((s) => s.settings.workoutReminder)
  const updateSettings = useStore((s) => s.updateSettings)
  const hasTrainingDays = draft.program !== "later" && draft.days.length > 0

  return (
    <>
      <StepHeader title={t.onboarding.remindersTitle} text={t.onboarding.remindersText} />
      {hasTrainingDays && (
        <Field title={t.settings.workoutReminder.title}>
          <ToggleRow
            title={t.onboarding.workoutReminder}
            value={reminder.enabled}
            onChange={(enabled) => {
              updateSettings({ workoutReminder: { ...reminder, enabled } })
            }}
          />
          {reminder.enabled && (
            <Row style={styles.planRow}>
              <T style={{ flex: 1 }}>{t.settings.workoutReminder.time}</T>
              <TimeButton
                value={reminder.time}
                onChange={(time) => {
                  updateSettings({ workoutReminder: { ...reminder, time } })
                }}
              />
            </Row>
          )}
        </Field>
      )}
      <Field title={t.onboarding.supplementsTitle} hint={t.onboarding.supplementsHint}>
        <Row style={{ gap: 6, flexWrap: "wrap" }}>
          {SUPPLEMENT_KEYS.map((key) => {
            const on = draft.supplements.includes(key)
            const s = t.onboarding.supplements[key]

            return (
              <Chip
                key={key}
                label={`${s.name} · ${s.dose}`}
                active={on}
                onPress={() => {
                  onChange({
                    supplements: on
                      ? draft.supplements.filter((x) => x !== key)
                      : [...draft.supplements, key],
                  })
                }}
              />
            )
          })}
        </Row>
      </Field>
      <T v="small" style={{ color: colors.faint }}>
        {t.onboarding.permissionHint}
      </T>
    </>
  )
}

const styles = StyleSheet.create({
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dayOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayText: { fontWeight: "700", color: colors.muted },
  planRow: {
    minHeight: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
})
