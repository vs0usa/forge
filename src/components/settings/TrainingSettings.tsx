import { Alert, View } from "react-native"
import { TimeButton } from "@/components/native/TimeButton"
import { Chip, Row, Section, Stepper, T, ToggleRow } from "@/components/ui"
import { useT } from "@/i18n"
import { restLabel } from "@/lib/format"
import { useStore } from "@/lib/store"
import { settingsStyles } from "./styles"

/** Workout-day reminder toggle and time. */
export function WorkoutReminderSettings() {
  const t = useT()
  const settings = useStore((s) => s.settings)
  const updateSettings = useStore((s) => s.updateSettings)

  return (
    <Section title={t.settings.workoutReminder.title}>
      <ToggleRow
        title={t.settings.workoutReminder.toggle}
        subtitle={t.settings.workoutReminder.toggleHint}
        value={settings.workoutReminder.enabled}
        onChange={(enabled) => {
          updateSettings({ workoutReminder: { ...settings.workoutReminder, enabled } })
        }}
      />
      {settings.workoutReminder.enabled && (
        <Row style={settingsStyles.row}>
          <T style={{ flex: 1 }}>{t.settings.workoutReminder.time}</T>
          <TimeButton
            value={settings.workoutReminder.time}
            onChange={(time) => {
              updateSettings({ workoutReminder: { ...settings.workoutReminder, time } })
            }}
          />
        </Row>
      )}
    </Section>
  )
}

/** Weight unit (converts every stored load), default rest, timer sounds and vibrations. */
export function TrainingSettings() {
  const t = useT()
  const settings = useStore((s) => s.settings)
  const updateSettings = useStore((s) => s.updateSettings)
  const setUnit = useStore((s) => s.setUnit)
  const changeUnit = (unit: "kg" | "lb") => {
    if (unit === settings.unit) {
      return
    }

    Alert.alert(
      t.settings.training.unitAlertTitle(t.common[unit]),
      t.settings.training.unitAlertText(t.common[unit]),
      [
        { text: t.common.cancel, style: "cancel" },
        {
          text: t.settings.training.convert,
          onPress: () => {
            setUnit(unit)
          },
        },
      ],
    )
  }

  return (
    <Section title={t.settings.training.title}>
      <Row style={settingsStyles.row}>
        <T style={{ flex: 1 }}>{t.settings.training.unit}</T>
        <Row style={{ gap: 6 }}>
          <Chip
            label={t.common.kg}
            active={settings.unit === "kg"}
            onPress={() => {
              changeUnit("kg")
            }}
          />
          <Chip
            label={t.common.lb}
            active={settings.unit === "lb"}
            onPress={() => {
              changeUnit("lb")
            }}
          />
        </Row>
      </Row>
      <Row style={settingsStyles.row}>
        <View style={{ flex: 1 }}>
          <T>{t.settings.training.defaultRest}</T>
          <T v="small">
            {restLabel(settings.defaultRest)} · {t.settings.training.defaultRestHint}
          </T>
        </View>
        <Stepper
          integer
          value={settings.defaultRest}
          step={15}
          min={0}
          max={600}
          suffix={t.common.seconds}
          width={56}
          onChange={(defaultRest) => {
            updateSettings({ defaultRest })
          }}
        />
      </Row>
      <ToggleRow
        title={t.settings.training.timerSounds}
        value={settings.sound}
        onChange={(sound) => {
          updateSettings({ sound })
        }}
      />
      <ToggleRow
        title={t.settings.training.beeps}
        subtitle={t.settings.training.beepsHint}
        value={settings.countdownBeeps}
        onChange={(countdownBeeps) => {
          updateSettings({ countdownBeeps })
        }}
      />
      <ToggleRow
        title={t.settings.training.vibrations}
        value={settings.vibrate}
        onChange={(vibrate) => {
          updateSettings({ vibrate })
        }}
      />
    </Section>
  )
}
