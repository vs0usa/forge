import { useRouter } from "expo-router"
import { useState } from "react"
import { Alert, ScrollView } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ActionSheet } from "@/components/ActionSheet"
import { LazyTab } from "@/components/LazyTab"
import { GestureScreen } from "@/components/SwipeToDelete"
import { Button, T } from "@/components/ui"
import { WeekSchedule } from "@/components/workouts/WeekSchedule"
import { WorkoutList } from "@/components/workouts/WorkoutList"
import { useT } from "@/i18n"
import { scrollInsets, tabTopPadding } from "@/lib/layout"
import { useStore } from "@/lib/store"
import { useStartSession } from "@/lib/useStartSession"
import { colors, spacing } from "@/theme"

function WorkoutsContent() {
  const t = useT()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const workouts = useStore((s) => s.workouts)
  const schedule = useStore((s) => s.schedule)
  const createWorkout = useStore((s) => s.createWorkout)
  const duplicateWorkout = useStore((s) => s.duplicateWorkout)
  const deleteWorkout = useStore((s) => s.deleteWorkout)
  const start = useStartSession()
  const [editingDay, setEditingDay] = useState<number | null>(null)
  const [menu, setMenu] = useState<{ id: string; name: string } | null>(null)
  const confirmDelete = (id: string, name: string) => {
    Alert.alert(t.workouts.deleteTitle(name || t.workouts.untitled), t.workouts.deleteText, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.common.delete,
        style: "destructive",
        onPress: () => {
          deleteWorkout(id)
        },
      },
    ])
  }
  const create = () => {
    const id = createWorkout()

    router.push({ pathname: "/workout/[id]", params: { id, isNew: "1" } })
  }

  return (
    <ScrollView
      {...scrollInsets}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingHorizontal: 22,
        paddingTop: tabTopPadding(insets.top, spacing.lg),
        paddingBottom: 48,
      }}
    >
      <T v="display">{t.workouts.title}</T>
      <T v="small" style={{ marginTop: spacing.sm }}>
        {t.workouts.subtitle}
      </T>

      <WeekSchedule
        workouts={workouts}
        schedule={schedule}
        editingDay={editingDay}
        onEditDay={setEditingDay}
      />

      <WorkoutList
        workouts={workouts}
        schedule={schedule}
        onCreate={create}
        onMenu={(w) => {
          setMenu({ id: w.id, name: w.name })
        }}
        onStart={start}
        onDelete={(w) => {
          confirmDelete(w.id, w.name)
        }}
      />

      <Button
        title={t.workouts.freeSession}
        variant="secondary"
        icon="flash-outline"
        onPress={() => {
          start(null)
        }}
        style={{ marginTop: spacing.xxl }}
      />

      <ActionSheet
        visible={Boolean(menu)}
        title={menu === null || menu.name === "" ? t.workouts.menuTitle : menu.name}
        onClose={() => {
          setMenu(null)
        }}
        options={
          menu
            ? [
                {
                  label: t.common.start,
                  icon: "play-outline",
                  onPress: () => {
                    start(menu.id)
                  },
                },
                {
                  label: t.common.edit,
                  icon: "create-outline",
                  onPress: () => {
                    router.push({ pathname: "/workout/[id]", params: { id: menu.id } })
                  },
                },
                {
                  label: t.workouts.duplicate,
                  icon: "copy-outline",
                  onPress: () => {
                    duplicateWorkout(menu.id)
                  },
                },
                {
                  label: t.common.delete,
                  icon: "trash-outline",
                  destructive: true,
                  onPress: () => {
                    confirmDelete(menu.id, menu.name)
                  },
                },
              ]
            : []
        }
      />
    </ScrollView>
  )
}

/** Mounted on first visit, or in the background shortly after launch (see LazyTab). */
export default function Workouts() {
  return (
    <LazyTab idleDelayMs={300}>
      <GestureScreen>
        <WorkoutsContent />
      </GestureScreen>
    </LazyTab>
  )
}
