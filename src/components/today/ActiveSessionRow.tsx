import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, StyleSheet, View } from "react-native"
import type { ActiveSession } from "@/lib/types"
import { T } from "@/components/ui"
import { useT } from "@/i18n"
import { mmss } from "@/lib/format"
import { colors, spacing } from "@/theme"

/** "In progress" row: rest countdown while resting, elapsed time otherwise. */
export function ActiveSessionRow({
  active,
  now,
  onPress,
}: {
  active: ActiveSession
  now: number
  onPress: () => void
}) {
  const t = useT()

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.activeRow, pressed && { opacity: 0.6 }]}
    >
      <View style={styles.liveDot} />
      <T style={{ flex: 1, fontWeight: "600" }} numberOfLines={1}>
        {t.today.inProgress(active.workoutName)}
      </T>
      {active.restEndsAt !== null && active.restEndsAt > now ? (
        <T v="mono" style={{ color: colors.accent }}>
          {t.today.restCountdown(mmss((active.restEndsAt - now) / 1000))}
        </T>
      ) : (
        <T v="mono" style={{ color: colors.muted }}>
          {mmss((now - active.startedAt) / 1000)}
        </T>
      )}
      <Ionicons name="chevron-forward" size={16} color={colors.faint} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  activeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent },
})
