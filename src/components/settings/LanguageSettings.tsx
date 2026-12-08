import type { LanguageSetting } from "@/i18n/core"
import { Chip, Row, Section } from "@/components/ui"
import { useT } from "@/i18n"
import { LOCALES } from "@/i18n/core"
import { useStore } from "@/lib/store"
import { settingsStyles } from "./styles"

const CHOICES: LanguageSetting[] = ["system", ...LOCALES]

/** App language: the device's, or a fixed one. The whole UI switches as soon as it changes. */
export function LanguageSettings() {
  const t = useT()
  const language = useStore((s) => s.settings.language)
  const updateSettings = useStore((s) => s.updateSettings)

  return (
    <Section title={t.language.title}>
      <Row style={[settingsStyles.row, { flexWrap: "wrap", gap: 6 }]}>
        {CHOICES.map((choice) => (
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
    </Section>
  )
}
