import type { useRouter } from "expo-router"
import { Alert } from "react-native"
import { getT } from "@/i18n"
import { isNonEmpty } from "./guards"
import { sessionStats, useStore } from "./store"

type Router = ReturnType<typeof useRouter>

/** Discards the running session (nothing saved). */
export function abandonSession(router: Router, leave: boolean) {
  useStore.getState().discardSession()

  if (leave && router.canGoBack()) {
    router.back()
  }
}

/**
 * Saves the running session and opens its summary. Asks first when some sets are not done.
 * `fromSession`: called from the session screen (the summary replaces it).
 */
export function finishSession(router: Router, { skipConfirm = false, fromSession = false } = {}) {
  const a = useStore.getState().active

  if (!a) {
    return
  }

  const t = getT()
  const st = sessionStats(a)
  const save = () => {
    const id = useStore.getState().finishSession()

    if (!isNonEmpty(id)) {
      return
    }

    const target = { pathname: "/summary/[id]" as const, params: { id, fresh: "1" } }

    if (fromSession) {
      router.replace(target)
    } else {
      router.push(target)
    }
  }

  if (st.sets === 0) {
    Alert.alert(t.session.noSetsTitle, t.session.noSetsMessage, [
      { text: t.session.keepGoing, style: "cancel" },
      {
        text: t.session.discard,
        style: "destructive",
        onPress: () => {
          abandonSession(router, fromSession)
        },
      },
    ])

    return
  }

  const remaining = a.exercises.reduce((n, e) => n + e.sets.filter((s) => !s.done).length, 0)

  if (skipConfirm || remaining === 0) {
    save()

    return
  }

  Alert.alert(t.session.finishTitle, t.session.finishMessage(remaining), [
    { text: t.session.keepGoing, style: "cancel" },
    { text: t.session.finish, onPress: save },
  ])
}

/** Shown when the last set is validated (from the session screen or by the timer, on any screen). */
export function promptAllDone(router: Router, fromSession: boolean) {
  const t = getT()

  Alert.alert(t.session.allDoneTitle, t.session.allDoneMessage, [
    { text: t.session.notYet, style: "cancel" },
    {
      text: t.common.save,
      onPress: () => {
        finishSession(router, { skipConfirm: true, fromSession })
      },
    },
  ])
}
