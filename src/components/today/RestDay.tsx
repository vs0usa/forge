import Ionicons from "@expo/vector-icons/Ionicons"
import { useRouter } from "expo-router"
import { Pressable, View } from "react-native"
import type { Workout } from "@/lib/types"
import { Button, Row, T } from "@/components/ui"
import { useT } from "@/i18n"
import { colors, spacing } from "@/theme"
import { todayStyles } from "./styles"

/** Nothing planned today: start another workout or a free session anyway. */
export function RestDay({
  workouts,
  pickOther,
  onPickOther,
  onStart,
}: {
  workouts: Workout[]
  pickOther: boolean
  onPickOther: () => void
  onStart: (workoutId: string | null) => void
}) {
  const t = useT()
  const router = useRouter()

  return (
    <>
      <T v="display" style={{ marginTop: spacing.xl }}>
        {t.today.restDay}
      </T>
      <T v="small" style={{ marginTop: spacing.sm }}>
        {t.today.restDayText}
      </T>
      {pickOther ? (
        <View style={{ marginTop: spacing.xl }}>
          {workouts.map((w) => (
            <Pressable
              key={w.id}
              accessibilityRole="button"
              accessibilityLabel={w.name || t.today.untitled}
              onPress={() => {
                onStart(w.id)
              }}
              style={({ pressed }) => [todayStyles.item, pressed && { opacity: 0.5 }]}
            >
              <View style={[todayStyles.colorDot, { backgroundColor: w.color }]} />
              <T style={{ flex: 1 }} numberOfLines={1}>
                {w.name || t.today.untitled}
              </T>
              <Ionicons name="play" size={14} color={colors.muted} />
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.session.freeWorkout}
            onPress={() => {
              onStart(null)
            }}
            style={({ pressed }) => [todayStyles.item, pressed && { opacity: 0.5 }]}
          >
            <View style={[todayStyles.colorDot, { borderWidth: 1, borderColor: colors.faint }]} />
            <T style={{ flex: 1 }}>{t.session.freeWorkout}</T>
            <Ionicons name="play" size={14} color={colors.muted} />
          </Pressable>
        </View>
      ) : (
        <Row style={{ gap: spacing.sm, marginTop: spacing.xl }}>
          <Button title={t.today.pickWorkout} onPress={onPickOther} style={{ flex: 1 }} />
          <Button
            title={t.today.schedule}
            variant="secondary"
            onPress={() => {
              router.navigate("/workouts")
            }}
          />
        </Row>
      )}
    </>
  )
}
