import type { ReactNode } from "react"
import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import Swipeable, { type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable"
import { useT } from "@/i18n"
import { tap } from "@/lib/feedback"
import { colors } from "@/theme"

const ACTION_WIDTH = 88

/**
 * Screens with swipeable rows get their own gesture root instead of one around the whole app
 * (same reason as KeyboardScreen: the gesture handler only loads when such a screen opens).
 */
export function GestureScreen({ children }: { children: ReactNode }) {
  return <GestureHandlerRootView style={{ flex: 1 }}>{children}</GestureHandlerRootView>
}

/** iOS-style row: swipe from right to left to reveal a Delete button. Screen readers get a "Delete" action. */
export function SwipeToDelete({
  onDelete,
  children,
}: {
  onDelete: () => void
  children: ReactNode
}) {
  const t = useT()
  const renderAction = (_progress: unknown, _translation: unknown, methods: SwipeableMethods) => (
    <Pressable
      onPress={() => {
        methods.close()
        onDelete()
      }}
      accessibilityRole="button"
      accessibilityLabel={t.common.delete}
      style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name="trash-outline" size={20} color="#fff" />
      <Text style={styles.actionText}>{t.common.delete}</Text>
    </Pressable>
  )

  return (
    <Swipeable
      friction={1.6}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight={false}
      renderRightActions={renderAction}
      onSwipeableWillOpen={tap}
    >
      <View
        style={{ backgroundColor: colors.bg }}
        accessibilityActions={[{ name: "delete", label: t.common.delete }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === "delete") {
            onDelete()
          }
        }}
      >
        {children}
      </View>
    </Swipeable>
  )
}

const styles = StyleSheet.create({
  action: {
    width: ACTION_WIDTH,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  actionText: { color: "#fff", fontSize: 12, fontWeight: "700" },
})
