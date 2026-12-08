import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { Pressable, ScrollView, StyleSheet, Text } from "react-native"
import type { ActiveSession, Exercise } from "@/lib/types"
import { useLocale, useT } from "@/i18n"
import { exerciseName } from "@/lib/sessionEngine"
import { useStore } from "@/lib/store"
import { colors, fonts } from "@/theme"

/** Horizontal strip of the session's exercises (done ones filled) and a "+" to add more. */
export function ExerciseStrip({ active, custom }: { active: ActiveSession; custom: Exercise[] }) {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const patchActive = useStore((s) => s.patchActive)

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={styles.strip}
    >
      {active.exercises.map((e, i) => {
        const done = e.sets.length > 0 && e.sets.every((s) => s.done)
        const on = i === active.currentIndex

        return (
          <Pressable
            key={e.uid}
            onPress={() => {
              patchActive({ currentIndex: i })
            }}
            accessibilityLabel={exerciseName(e, custom, locale)}
            style={[
              styles.stripItem,
              on && { borderColor: colors.text },
              done && { backgroundColor: colors.accent, borderColor: colors.accent },
            ]}
          >
            <Text
              style={[
                styles.stripText,
                on && { color: colors.text },
                done && { color: colors.accentText },
              ]}
            >
              {String(i + 1).padStart(2, "0")}
            </Text>
          </Pressable>
        )
      })}
      <Pressable
        onPress={() => {
          router.push({ pathname: "/picker", params: { target: "session" } })
        }}
        style={[styles.stripItem, { borderStyle: "dashed" }]}
        accessibilityLabel={t.session.addExercises}
      >
        <Ionicons name="add" size={16} color={colors.muted} />
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  strip: { gap: 8, paddingHorizontal: 22, paddingVertical: 14 },
  stripItem: {
    width: 38,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stripText: { color: colors.muted, fontFamily: fonts.mono, fontSize: 12 },
})
