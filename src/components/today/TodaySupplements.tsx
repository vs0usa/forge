import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { Pressable, StyleSheet, View } from "react-native"
import type { Supplement } from "@/lib/types"
import { Section, T, TextAction } from "@/components/ui"
import { useT } from "@/i18n"
import { tap } from "@/lib/feedback"
import { colors } from "@/theme"
import { todayStyles } from "./styles"

/** Today's supplements, checked off with a tap. */
export function TodaySupplements({
  supplements,
  taken,
  onToggle,
}: {
  supplements: Supplement[]
  taken: string[]
  onToggle: (supplementId: string) => void
}) {
  const t = useT()
  const router = useRouter()

  return (
    <Section
      title={t.today.supplements}
      action={
        <TextAction
          label={t.today.manage}
          color={colors.muted}
          onPress={() => {
            router.navigate("/settings")
          }}
        />
      }
    >
      {supplements.length === 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.today.addReminder}
          onPress={() => {
            router.push("/supplement/new")
          }}
          style={todayStyles.item}
        >
          <T v="muted" style={{ flex: 1 }}>
            {t.today.addReminder}
          </T>
          <Ionicons name="add" size={18} color={colors.muted} />
        </Pressable>
      ) : (
        supplements.map((s) => {
          const isTaken = taken.includes(s.id)

          return (
            <Pressable
              key={s.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isTaken }}
              onPress={() => {
                tap()
                onToggle(s.id)
              }}
              style={({ pressed }) => [todayStyles.item, pressed && { opacity: 0.5 }]}
            >
              <View
                style={[
                  styles.check,
                  isTaken && { backgroundColor: colors.accent, borderColor: colors.accent },
                ]}
              >
                {isTaken && <Ionicons name="checkmark" size={13} color={colors.accentText} />}
              </View>
              <T style={[{ flex: 1 }, isTaken && { color: colors.muted }]} numberOfLines={1}>
                {s.name}
                {s.dose ? <T v="small"> · {s.dose}</T> : null}
              </T>
              <T style={todayStyles.itemTarget}>{s.enabled ? s.times.join(" · ") : t.today.off}</T>
            </Pressable>
          )
        })
      )}
    </Section>
  )
}

const styles = StyleSheet.create({
  check: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.faint,
    alignItems: "center",
    justifyContent: "center",
  },
})
