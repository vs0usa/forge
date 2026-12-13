import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { View } from "react-native"
import { KeyboardStickyView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { Exercise } from "@/lib/types"
import { ExerciseBrowser } from "@/components/ExerciseBrowser"
import { KeyboardScreen } from "@/components/KeyboardScreen"
import { Button, Row, TextAction } from "@/components/ui"
import { useT } from "@/i18n"
import { tap } from "@/lib/feedback"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"

/** Multi-select exercise picker. `target` is a workout id, or "session" for the running session. */
export default function Picker() {
  const { target } = useLocalSearchParams<{ target: string }>()
  const router = useRouter()
  const t = useT()
  const insets = useSafeAreaInsets()
  const [selected, setSelected] = useState<string[]>([])
  const addToWorkout = useStore((s) => s.addExercisesToWorkout)
  const addToSession = useStore((s) => s.addExercisesToSession)
  const confirm = () => {
    if (target === "session") {
      addToSession(selected)
    } else if (target) {
      addToWorkout(target, selected)
    }

    router.back()
  }
  // stable identity is handled by the React Compiler
  const toggle = (ex: Exercise) => {
    tap()
    setSelected((s) => (s.includes(ex.id) ? s.filter((x) => x !== ex.id) : [...s, ex.id]))
  }

  return (
    <KeyboardScreen>
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: spacing.sm }}>
        <Stack.Screen options={{ title: t.library.pickerTitle }} />
        <ExerciseBrowser
          selected={selected}
          onPress={toggle}
          bottomPadding={insets.bottom + 100}
          header={
            <Row style={{ justifyContent: "flex-end", marginBottom: spacing.md }}>
              <TextAction
                label={t.library.newCustom}
                color={colors.muted}
                onPress={() => {
                  router.push({
                    pathname: "/custom-exercise",
                    params: { target, selected: selected.join(",") },
                  })
                }}
              />
            </Row>
          }
        />
        <KeyboardStickyView
          offset={{ opened: insets.bottom }}
          style={{ position: "absolute", left: 22, right: 22, bottom: insets.bottom + spacing.lg }}
        >
          <Button
            title={
              selected.length > 0 ? t.library.addSelected(selected.length) : t.library.selectPrompt
            }
            disabled={selected.length === 0}
            onPress={confirm}
          />
        </KeyboardStickyView>
      </View>
    </KeyboardScreen>
  )
}
