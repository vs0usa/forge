import { StyleSheet } from "react-native"
import { TimeButton } from "@/components/native/TimeButton"
import { Chip, Row, T, ToggleRow } from "@/components/ui"
import { useT } from "@/i18n"
import { SUPPLEMENT_KEYS } from "@/lib/onboarding"
import { useStore } from "@/lib/store"
import { colors } from "@/theme"
import type { Draft } from "./draft"
import { Field, StepHeader } from "./shared"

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
  const hasTrainingDays = Object.values(draft.week).some((p) => p?.kind === "workout")
  const asksPermission = draft.supplements.length > 0 || (reminder.enabled && hasTrainingDays)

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
      {asksPermission && (
        <T v="small" style={{ color: colors.faint }}>
          {t.onboarding.permissionHint}
        </T>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  planRow: {
    minHeight: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
})
