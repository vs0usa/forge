import { View } from "react-native"
import type { LanguageSetting } from "@/i18n/core"
import { Chip, Row, T } from "@/components/ui"
import { useT } from "@/i18n"
import { LOCALES } from "@/i18n/core"
import { restLabel } from "@/lib/format"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"
import { Field, StepHeader } from "./shared"

const LANGUAGES: LanguageSetting[] = ["system", ...LOCALES]
const RESTS = [60, 90, 120, 180]

/** Name, promise, and the language (picked first so the rest of the setup reads in it). */
export function WelcomeStep() {
  const t = useT()
  const language = useStore((s) => s.settings.language)
  const updateSettings = useStore((s) => s.updateSettings)

  return (
    <View style={{ flex: 1, justifyContent: "center" }}>
      <T v="display" style={{ fontSize: 56, lineHeight: 60, color: colors.accent }}>
        {t.onboarding.welcomeTitle}
      </T>
      <T v="h3" style={{ marginTop: spacing.lg, color: colors.muted, fontWeight: "500" }}>
        {t.onboarding.welcomeText}
      </T>
      <View style={{ marginTop: spacing.xxl * 1.5 }}>
        <Field title={t.onboarding.language}>
          <Row style={{ gap: 6, flexWrap: "wrap" }}>
            {LANGUAGES.map((choice) => (
              <Chip
                key={choice}
                label={t.language[choice]}
                active={language === choice}
                onPress={() => {
                  updateSettings({ language: choice })
                }}
              />
            ))}
          </Row>
        </Field>
      </View>
    </View>
  )
}

/** Weight unit and default rest: they shape every exercise added afterwards. */
export function BasicsStep() {
  const t = useT()
  const unit = useStore((s) => s.settings.unit)
  const defaultRest = useStore((s) => s.settings.defaultRest)
  const setUnit = useStore((s) => s.setUnit)
  const updateSettings = useStore((s) => s.updateSettings)

  return (
    <>
      <StepHeader title={t.onboarding.basicsTitle} text={t.onboarding.basicsText} />
      <Field title={t.onboarding.unit}>
        <Row style={{ gap: 6 }}>
          {(["kg", "lb"] as const).map((u) => (
            <Chip
              key={u}
              label={t.common[u]}
              active={unit === u}
              onPress={() => {
                setUnit(u)
              }}
            />
          ))}
        </Row>
      </Field>
      <Field title={t.onboarding.rest} hint={t.onboarding.restHint}>
        <Row style={{ gap: 6, flexWrap: "wrap" }}>
          {RESTS.map((r) => (
            <Chip
              key={r}
              label={restLabel(r)}
              active={defaultRest === r}
              onPress={() => {
                updateSettings({ defaultRest: r })
              }}
            />
          ))}
        </Row>
      </Field>
    </>
  )
}
