import { BottomSheet, RNHostView } from "@expo/ui"
import Ionicons from "@expo/vector-icons/Ionicons"
import { Platform, Pressable, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { T, type IconName } from "@/components/ui"
import { colors, spacing } from "@/theme"

export type SheetOption = {
  /** Stable React key when labels can repeat (defaults to `label`). */
  id?: string
  label: string
  icon?: IconName
  color?: string
  destructive?: boolean
  onPress: () => void
}

/** List of actions in a native modal bottom sheet (Material 3 / SwiftUI via @expo/ui). On iOS 26 the system sheet is Liquid Glass, so no container colour there. */
export function ActionSheet({
  visible,
  title,
  subtitle,
  options,
  onClose,
}: {
  visible: boolean
  title?: string
  subtitle?: string
  options: SheetOption[]
  onClose: () => void
}) {
  const insets = useSafeAreaInsets()

  return (
    <BottomSheet
      isPresented={visible}
      onDismiss={onClose}
      containerColor={Platform.OS === "android" ? colors.card : undefined}
      scrimColor="rgba(0,0,0,0.6)"
      contentPadding={Platform.OS === "android" ? 0 : { top: spacing.lg }}
    >
      {/* RNHostView makes the React Native rows touchable inside the native sheet window */}
      <RNHostView matchContents={{ vertical: true }}>
        <View style={{ paddingBottom: insets.bottom + spacing.md }}>
          {title !== undefined && title !== "" ? (
            <View style={styles.head}>
              <T v="label">{title}</T>
              {subtitle !== undefined && subtitle !== "" ? (
                <T v="small" style={{ marginTop: 2 }}>
                  {subtitle}
                </T>
              ) : null}
            </View>
          ) : null}
          {options.map((o) => (
            <Pressable
              key={o.id ?? o.label}
              accessibilityRole="button"
              accessibilityLabel={o.label}
              onPress={() => {
                onClose()
                // let the sheet start closing before navigating / opening an alert
                setTimeout(o.onPress, 120)
              }}
              style={({ pressed }) => [
                styles.option,
                pressed && { backgroundColor: colors.cardAlt },
              ]}
            >
              {o.icon ? (
                <Ionicons
                  name={o.icon}
                  size={20}
                  color={o.color ?? (o.destructive === true ? colors.danger : colors.muted)}
                />
              ) : null}
              <T
                style={{
                  fontSize: 16,
                  color: o.destructive === true ? colors.danger : colors.text,
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {o.label}
              </T>
            </Pressable>
          ))}
        </View>
      </RNHostView>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: spacing.xl, paddingBottom: spacing.sm },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    paddingVertical: 15,
    paddingHorizontal: spacing.xl,
  },
})
