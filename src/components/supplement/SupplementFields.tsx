import { useState } from "react"
import { Pressable, StyleSheet } from "react-native"
import type { Supplement } from "@/lib/types"
import { TimeButton } from "@/components/native/TimeButton"
import { Chip, IconButton, Row, Section } from "@/components/ui"
import { useT } from "@/i18n"
import { WEEK_ORDER, uid } from "@/lib/format"
import { useStore } from "@/lib/store"
import { colors, spacing, workoutColors } from "@/theme"

type Patch = (p: Partial<Supplement>) => void

/** Quick-fill chips for a new reminder (name + usual dose). */
export function PresetChips({ name, patch }: { name: string; patch: Patch }) {
  const t = useT()

  return (
    <Row style={{ flexWrap: "wrap", gap: 6, marginBottom: spacing.lg }}>
      {t.supplement.presets.map((p) => (
        <Chip
          key={p.name}
          label={p.name}
          active={name === p.name}
          onPress={() => {
            patch(p)
          }}
        />
      ))}
    </Row>
  )
}

/** Reminder times (up to 6). Duplicates are allowed while editing; saving dedupes them. */
export function TimesSection({ times, patch }: { times: string[]; patch: Patch }) {
  // Stable keys, parallel to `times`: a time's value changes while its native picker is open,
  // so it can't be the key (the picker would remount), and duplicates are possible.
  const t = useT()
  const [keys, setKeys] = useState(() => times.map(() => uid()))

  return (
    <Section title={t.supplement.times}>
      <Row style={{ flexWrap: "wrap", gap: spacing.sm }}>
        {times.map((time, i) => (
          <Row key={keys[i]} style={{ gap: 0 }}>
            <TimeButton
              value={time}
              onChange={(v) => {
                patch({ times: times.map((x, j) => (j === i ? v : x)) })
              }}
            />
            {times.length > 1 && (
              <IconButton
                icon="close"
                label={t.supplement.removeTime}
                size={15}
                color={colors.faint}
                onPress={() => {
                  setKeys(keys.filter((_, j) => j !== i))
                  patch({ times: times.filter((_, j) => j !== i) })
                }}
              />
            )}
          </Row>
        ))}
        {times.length < 6 && (
          <Chip
            label={t.supplement.addTime}
            onPress={() => {
              setKeys([...keys, uid()])
              patch({ times: [...times, "12:00"] })
            }}
          />
        )}
      </Row>
    </Section>
  )
}

export function DaysSection({ days, patch }: { days: number[]; patch: Patch }) {
  const t = useT()

  return (
    <Section title={t.supplement.days}>
      <Row style={{ gap: 6, flexWrap: "wrap" }}>
        {WEEK_ORDER.map((d) => {
          const on = days.includes(d)

          return (
            <Chip
              key={d}
              label={t.dates.dayShort[d] ?? ""}
              active={on}
              onPress={() => {
                patch({ days: on ? days.filter((x) => x !== d) : [...days, d] })
              }}
            />
          )
        })}
      </Row>
      <Row style={{ gap: 6, marginTop: spacing.sm }}>
        <Chip
          label={t.supplement.allDays}
          onPress={() => {
            patch({ days: [0, 1, 2, 3, 4, 5, 6] })
          }}
        />
        <Chip
          label={t.supplement.weekdays}
          onPress={() => {
            patch({ days: [1, 2, 3, 4, 5] })
          }}
        />
        <Chip
          label={t.supplement.trainingDays}
          onPress={() => {
            const sch = useStore.getState().schedule

            patch({ days: [0, 1, 2, 3, 4, 5, 6].filter((d) => Boolean(sch[String(d)])) })
          }}
        />
      </Row>
    </Section>
  )
}

export function ColorSection({ color, patch }: { color: string; patch: Patch }) {
  const t = useT()

  return (
    <Section title={t.supplement.color}>
      <Row style={{ gap: 12 }}>
        {workoutColors.map((c, i) => (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={t.supplement.colorLabel(t.common.colorNames[i] ?? c)}
            accessibilityState={{ selected: color === c }}
            hitSlop={4}
            onPress={() => {
              patch({ color: c })
            }}
            style={[styles.color, { backgroundColor: c }, color === c && styles.colorActive]}
          />
        ))}
      </Row>
    </Section>
  )
}

const styles = StyleSheet.create({
  color: { width: 26, height: 26, borderRadius: 13 },
  colorActive: {
    borderWidth: 2,
    borderColor: colors.bg,
    outlineWidth: 2,
    outlineColor: colors.text,
  },
})
