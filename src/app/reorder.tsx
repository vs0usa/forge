import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ReorderList } from "@/components/editor/ReorderList"
import { GestureScreen } from "@/components/SwipeToDelete"
import { Button, T } from "@/components/ui"
import { useT } from "@/i18n"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"

/** Drag and drop the exercises of a workout (`workoutId`), in compact rows. */
export default function Reorder() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>()
  const router = useRouter()
  const t = useT()
  const insets = useSafeAreaInsets()
  const workout = useStore((s) => s.workouts.find((w) => w.id === workoutId))
  const [dragging, setDragging] = useState(false)

  return (
    <GestureScreen>
      <Stack.Screen options={{ title: t.editor.reorder }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScrollView
          scrollEnabled={!dragging}
          contentContainerStyle={{
            paddingHorizontal: 14,
            paddingTop: spacing.lg,
            paddingBottom: 120,
          }}
        >
          <T v="small" style={{ paddingHorizontal: spacing.sm }}>
            {t.editor.reorderHint}
          </T>
          {workout ? (
            <ReorderList
              workoutId={workout.id}
              items={workout.exercises}
              onDragChange={setDragging}
            />
          ) : null}
        </ScrollView>
        <View
          style={{ position: "absolute", left: 22, right: 22, bottom: insets.bottom + spacing.lg }}
        >
          <Button
            title={t.common.done}
            onPress={() => {
              router.back()
            }}
          />
        </View>
      </View>
    </GestureScreen>
  )
}
