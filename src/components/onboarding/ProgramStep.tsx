import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { View } from "react-native"
import { Button, IconButton, Input, Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { exerciseLabel, findExercise } from "@/lib/exercises"
import {
  SUGGESTED_DAYS,
  TEMPLATE_IDS,
  templateExercises,
  templateWorkoutNames,
  type ProgramChoice,
  type TemplateId,
} from "@/lib/onboarding"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"
import type { Draft } from "./draft"
import { ChoiceCard, StepHeader } from "./shared"

const CHOICES: ProgramChoice[] = ["own", ...TEMPLATE_IDS, "later"]

/** "Build my own": a name and exercises picked in the library (the workout exists in the store as a draft). */
function OwnWorkout({ draft, onChange }: { draft: Draft; onChange: (p: Partial<Draft>) => void }) {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const custom = useStore((s) => s.customExercises)
  const workout = useStore((s) => s.workouts.find((w) => w.id === draft.ownId))
  const exercises = workout?.exercises ?? []
  const remove = useStore((s) => s.removeWorkoutExercise)
  const addExercises = () => {
    let id = draft.ownId

    if (id === null) {
      id = useStore.getState().createWorkout()
      onChange({ ownId: id })
    }

    router.push({ pathname: "/picker", params: { target: id } })
  }

  return (
    <>
      <Input
        value={draft.ownName}
        onChangeText={(ownName) => {
          onChange({ ownName })
        }}
        placeholder={t.onboarding.ownNamePlaceholder}
        accessibilityLabel={t.onboarding.ownName}
        returnKeyType="done"
        style={{ backgroundColor: colors.cardAlt }}
      />
      <View style={{ marginTop: spacing.md }}>
        {exercises.length === 0 ? (
          <T v="small">{t.onboarding.noExercises}</T>
        ) : (
          exercises.map((e) => {
            const ex = findExercise(e.exerciseId, custom)

            return (
              <Row key={e.uid} style={{ minHeight: 40, gap: spacing.sm }}>
                <T style={{ flex: 1 }} numberOfLines={1}>
                  {ex ? exerciseLabel(ex, locale) : e.exerciseId}
                </T>
                <IconButton
                  icon="close"
                  size={18}
                  color={colors.faint}
                  label={t.common.remove}
                  onPress={() => {
                    if (draft.ownId !== null) {
                      remove(draft.ownId, e.uid)
                    }
                  }}
                />
              </Row>
            )
          })
        )}
      </View>
      <Button
        small
        variant="secondary"
        icon="add"
        title={exercises.length === 0 ? t.onboarding.addExercises : t.onboarding.addMore}
        onPress={addExercises}
        style={{ marginTop: spacing.md, alignSelf: "flex-start" }}
      />
    </>
  )
}

/** What a template contains, with the exercise names in the current language. */
function TemplatePreview({ id }: { id: TemplateId }) {
  const t = useT()
  const locale = useLocale()
  const names = templateWorkoutNames(id, t.onboarding.workoutNames)

  return (
    <>
      {templateExercises(id).map((ids, i) => (
        <View key={names[i]} style={{ marginBottom: spacing.md }}>
          <T style={{ fontWeight: "600" }}>{names[i]}</T>
          {ids.map((exId) => {
            const ex = findExercise(exId)

            return (
              <Row key={exId} style={{ gap: 6, marginTop: 3 }}>
                <Ionicons name="remove" size={12} color={colors.faint} />
                <T v="small" style={{ flex: 1 }} numberOfLines={1}>
                  {ex ? exerciseLabel(ex, locale) : exId}
                </T>
              </Row>
            )
          })}
        </View>
      ))}
      <T v="small" style={{ color: colors.faint }}>
        {t.onboarding.templateHint}
      </T>
    </>
  )
}

/** Start from a template, build a workout, or start empty. */
export function ProgramStep({
  draft,
  onChange,
}: {
  draft: Draft
  onChange: (p: Partial<Draft>) => void
}) {
  const t = useT()

  return (
    <>
      <StepHeader title={t.onboarding.programTitle} text={t.onboarding.programText} />
      {CHOICES.map((choice) => (
        <ChoiceCard
          key={choice}
          title={t.onboarding.choices[choice].title}
          text={t.onboarding.choices[choice].text}
          selected={draft.program === choice}
          onPress={() => {
            if (choice !== draft.program) {
              onChange({ program: choice, days: [...SUGGESTED_DAYS[choice]] })
            }
          }}
        >
          {choice === "own" && <OwnWorkout draft={draft} onChange={onChange} />}
          {choice !== "own" && choice !== "later" && <TemplatePreview id={choice} />}
        </ChoiceCard>
      ))}
    </>
  )
}
