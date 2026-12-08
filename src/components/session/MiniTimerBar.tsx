import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { Glass } from "@/components/native/Glass"
import { T } from "@/components/ui"
import { useT } from "@/i18n"
import { mmss } from "@/lib/format"
import { stopRest } from "@/lib/sessionEngine"
import { colors, fonts } from "@/theme"

/**
 * Compact timer bar shown with the sets during a rest / timed set; a tap goes back to the full timer.
 * iOS 26: floating Liquid Glass capsule above the content. Elsewhere: a bar docked at the bottom.
 */
export function MiniTimerBar({
  timer,
  endsAt,
  now,
  glass,
  bottomInset,
  onExpand,
}: {
  timer: "rest" | "timed"
  endsAt: number
  now: number
  glass: boolean
  bottomInset: number
  onExpand: () => void
}) {
  const t = useT()
  const label = <T v="label">{timer === "rest" ? t.session.rest : t.session.set}</T>
  const time = <Text style={styles.miniTime}>{mmss(Math.max(0, (endsAt - now) / 1000))}</Text>

  if (glass) {
    return (
      <Glass interactive style={[styles.miniGlass, { bottom: bottomInset + 8 }]}>
        <Pressable onPress={onExpand} style={styles.miniGlassInner}>
          {label}
          {time}
          <View style={{ flex: 1 }} />
          {timer === "rest" ? (
            <Pressable
              onPress={stopRest}
              hitSlop={8}
              style={[styles.miniBtn, { borderRadius: 16 }]}
            >
              <Text style={styles.miniBtnText}>{t.session.skipUpper}</Text>
            </Pressable>
          ) : null}
          <Ionicons name="chevron-up" size={18} color={colors.text} />
        </Pressable>
      </Glass>
    )
  }

  return (
    <Pressable onPress={onExpand} style={[styles.miniBar, { paddingBottom: bottomInset + 12 }]}>
      {label}
      {time}
      <View style={{ flex: 1 }} />
      {timer === "rest" ? (
        <Pressable onPress={stopRest} hitSlop={8} style={styles.miniBtn}>
          <Text style={styles.miniBtnText}>{t.session.skipUpper}</Text>
        </Pressable>
      ) : null}
      <Ionicons name="chevron-up" size={18} color={colors.muted} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  miniGlass: { position: "absolute", left: 12, right: 12, borderRadius: 30 },
  miniGlassInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    height: 60,
  },
  miniBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 22,
    paddingTop: 14,
    backgroundColor: colors.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  miniTime: { color: colors.text, fontFamily: fonts.mono, fontSize: 22 },
  miniBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: colors.accent,
  },
  miniBtnText: {
    color: colors.accentText,
    fontFamily: fonts.mono,
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 1,
  },
})
