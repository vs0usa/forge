import { useRouter } from "expo-router"
import { Pressable, StyleSheet, View } from "react-native"
import type { Workout } from "@/lib/types"
import { SwipeToDelete } from "@/components/SwipeToDelete"
import { Button, Empty, IconButton, Section, T, TextAction } from "@/components/ui"
import { useT } from "@/i18n"
import { WEEK_ORDER } from "@/lib/format"
import { estimateWorkoutMinutes } from "@/lib/store"
import { colors } from "@/theme"

/** Every workout with its days; long press or "…" opens its menu, swipe left deletes it. */
export function WorkoutList({
  workouts,
  schedule,
  onCreate,
  onMenu,
  onStart,
  onDelete,
}: {
  workouts: Workout[]
  schedule: Record<string, string | null>
  onCreate: () => void
  onMenu: (workout: Workout) => void
  onStart: (workoutId: string) => void
  onDelete: (workoutId: string) => void
}) {
  const t = useT()
  const router = useRouter()

  return (
    <Section
      title={t.workouts.listTitle(workouts.length)}
      action={<TextAction label={t.workouts.new} onPress={onCreate} />}
    >
      {workouts.length === 0 ? (
        <Empty icon="barbell-outline" title={t.workouts.emptyTitle} text={t.workouts.emptyText}>
          <Button title={t.workouts.create} onPress={onCreate} />
        </Empty>
      ) : (
        workouts.map((w) => {
          const days = WEEK_ORDER.filter((d) => schedule[String(d)] === w.id)
          const sets = w.exercises.reduce((a, e) => a + e.sets.length, 0)

          return (
            <SwipeToDelete
              key={w.id}
              onDelete={() => {
                onDelete(w.id)
              }}
            >
              <Pressable
                onPress={() => {
                  router.push({ pathname: "/workout/[id]", params: { id: w.id } })
                }}
                onLongPress={() => {
                  onMenu(w)
                }}
                style={({ pressed }) => [styles.workoutRow, pressed && { opacity: 0.6 }]}
              >
                <View style={[styles.bar, { backgroundColor: w.color }]} />
                <View style={{ flex: 1 }}>
                  <T v="h3" numberOfLines={1}>
                    {w.name || t.workouts.untitled}
                  </T>
                  <T v="small" numberOfLines={1}>
                    {t.workouts.summary(w.exercises.length, sets, estimateWorkoutMinutes(w))}
                    {days.length > 0
                      ? `  ·  ${days.map((d) => t.dates.dayShort[d]).join(" ")}`
                      : ""}
                  </T>
                </View>
                <IconButton
                  icon="ellipsis-horizontal"
                  label={t.workouts.options}
                  size={18}
                  color={colors.faint}
                  onPress={() => {
                    onMenu(w)
                  }}
                />
                <IconButton
                  icon="play"
                  label={t.workouts.startNamed(w.name)}
                  size={16}
                  color={colors.text}
                  disabled={w.exercises.length === 0}
                  onPress={() => {
                    onStart(w.id)
                  }}
                  style={styles.play}
                />
              </Pressable>
            </SwipeToDelete>
          )
        })
      )}
    </Section>
  )
}

const styles = StyleSheet.create({
  workoutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  bar: { width: 3, alignSelf: "stretch", borderRadius: 2 },
  play: { width: 38, height: 38, borderWidth: 1, borderColor: colors.border },
})
