import { useRouter } from "expo-router"
import { Alert } from "react-native"
import type { ActiveSession } from "@/lib/types"
import { ActionSheet } from "@/components/ActionSheet"
import { useT } from "@/i18n"
import { startRest } from "@/lib/sessionEngine"
import { abandonSession } from "@/lib/sessionFlow"
import { useStore } from "@/lib/store"

/** Session options: collapse, add exercises, start a rest, abandon. */
export function SessionMenu({
  active,
  visible,
  onClose,
  onStartRest,
}: {
  active: ActiveSession
  visible: boolean
  onClose: () => void
  /** Called before a manual rest starts (the timer is shown full screen). */
  onStartRest: () => void
}) {
  const t = useT()
  const router = useRouter()

  return (
    <ActionSheet
      visible={visible}
      title={active.workoutName}
      onClose={onClose}
      options={[
        {
          label: t.session.minimizeInBackground,
          icon: "chevron-down",
          onPress: () => {
            router.back()
          },
        },
        {
          label: t.session.addExercises,
          icon: "add",
          onPress: () => {
            router.push({ pathname: "/picker", params: { target: "session" } })
          },
        },
        {
          label: t.session.startRest,
          icon: "hourglass-outline",
          onPress: () => {
            onStartRest()
            void startRest(
              active.exercises[active.currentIndex]?.rest ||
                useStore.getState().settings.defaultRest,
            )
          },
        },
        {
          label: t.session.discardWorkout,
          icon: "close-circle-outline",
          destructive: true,
          onPress: () => {
            Alert.alert(t.session.discardTitle, t.session.discardMessage, [
              { text: t.common.no, style: "cancel" },
              {
                text: t.session.discard,
                style: "destructive",
                onPress: () => {
                  abandonSession(router, true)
                },
              },
            ])
          },
        },
      ]}
    />
  )
}
