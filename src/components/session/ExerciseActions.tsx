import { Alert } from "react-native"
import { Button, Row } from "@/components/ui"
import { useT } from "@/i18n"
import { useStore } from "@/lib/store"
import { spacing } from "@/theme"

/** Add a set / remove the exercise, then previous / next exercise. */
export function ExerciseActions({
  exIndex,
  exerciseCount,
  name,
}: {
  exIndex: number
  exerciseCount: number
  /** Name of the current exercise, shown in the removal confirmation. */
  name: string
}) {
  const t = useT()
  const patchActive = useStore((s) => s.patchActive)
  const addSet = useStore((s) => s.addSet)
  const removeSessionExercise = useStore((s) => s.removeSessionExercise)

  return (
    <>
      <Row style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Button
          small
          title={t.session.addSet}
          icon="add"
          variant="secondary"
          style={{ flex: 1 }}
          onPress={() => {
            addSet(exIndex)
          }}
        />
        <Button
          small
          title={t.session.removeExercise}
          variant="secondary"
          style={{ flex: 1 }}
          onPress={() => {
            Alert.alert(t.session.removeExerciseTitle, name, [
              { text: t.common.cancel, style: "cancel" },
              {
                text: t.common.remove,
                style: "destructive",
                onPress: () => {
                  removeSessionExercise(exIndex)
                },
              },
            ])
          }}
        />
      </Row>
      <Row style={{ marginTop: spacing.sm }}>
        <Button
          small
          title={t.common.previous}
          icon="arrow-back"
          variant="ghost"
          style={{ flex: 1 }}
          disabled={exIndex === 0}
          onPress={() => {
            patchActive({ currentIndex: exIndex - 1 })
          }}
        />
        <Button
          small
          title={t.common.next}
          icon="arrow-forward"
          variant="ghost"
          style={{ flex: 1 }}
          disabled={exIndex >= exerciseCount - 1}
          onPress={() => {
            patchActive({ currentIndex: exIndex + 1 })
          }}
        />
      </Row>
    </>
  )
}
