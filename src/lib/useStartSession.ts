import { useRouter } from "expo-router"
import { Alert } from "react-native"
import { useT } from "@/i18n"
import { tap } from "./feedback"
import { isNonEmpty } from "./guards"
import { useStore } from "./store"

export function useStartSession() {
  const router = useRouter()
  const t = useT()

  return (workoutId: string | null) => {
    const { active, startSession } = useStore.getState()

    if (active) {
      if (isNonEmpty(active.workoutId) && active.workoutId === workoutId) {
        router.push("/session")

        return
      }

      // Android lays 3 buttons out as [neutral, negative, positive]: keep the safe choice on the right.
      Alert.alert(t.session.inProgressTitle, t.session.inProgressMessage(active.workoutName), [
        { text: t.common.cancel, style: "cancel" },
        {
          text: t.session.discard,
          style: "destructive",
          onPress: () => {
            startSession(workoutId)
            router.push("/session")
          },
        },
        {
          text: t.session.resume,
          onPress: () => {
            router.push("/session")
          },
        },
      ])

      return
    }

    tap()
    startSession(workoutId)
    router.push("/session")
  }
}
