import type { ReactNode } from "react"
import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, StyleSheet, View } from "react-native"
import { T } from "@/components/ui"
import { colors, radius, spacing } from "@/theme"

/** Title and intro of an onboarding step. */
export function StepHeader({ title, text }: { title: string; text: string }) {
  return (
    <View style={{ marginBottom: spacing.xl }}>
      <T v="h1">{title}</T>
      <T v="muted" style={{ marginTop: spacing.sm }}>
        {text}
      </T>
    </View>
  )
}

/** A labelled group of controls inside a step. */
export function Field({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <View style={{ marginBottom: spacing.xl }}>
      <T v="label" style={{ marginBottom: spacing.sm }}>
        {title}
      </T>
      {children}
      {hint !== undefined && (
        <T v="small" style={{ marginTop: spacing.sm }}>
          {hint}
        </T>
      )}
    </View>
  )
}

/** Selectable card (radio-like) with a title and a description. */
export function ChoiceCard({
  title,
  text,
  selected,
  onPress,
  children,
}: {
  title: string
  text: string
  selected: boolean
  onPress: () => void
  children?: ReactNode
}) {
  return (
    <View style={[styles.card, selected && styles.cardSelected]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        style={({ pressed }) => [styles.cardHead, pressed && { opacity: 0.6 }]}
      >
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: "700" }}>{title}</T>
          <T v="small" style={{ marginTop: 2 }}>
            {text}
          </T>
        </View>
        <Ionicons
          name={selected ? "radio-button-on" : "radio-button-off"}
          size={22}
          color={selected ? colors.accent : colors.faint}
        />
      </Pressable>
      {selected && children !== undefined ? <View style={styles.cardBody}>{children}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  cardSelected: { borderColor: colors.accent, backgroundColor: colors.card },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  cardBody: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
})
