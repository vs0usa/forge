import { Image } from "expo-image"
import * as Notifications from "expo-notifications"
import { DarkTheme, Stack, ThemeProvider, usePathname, useRouter } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import * as SystemUI from "expo-system-ui"
import { useEffect, useEffectEvent, useState } from "react"
import { AppState } from "react-native"
import { useT } from "@/i18n"
import { frameUrls, findExercise } from "@/lib/exercises"
import { initAudio } from "@/lib/feedback"
import { dateKey } from "@/lib/format"
import { IOS } from "@/lib/layout"
import {
  ACTION_TAKEN,
  configureNotifications,
  ensurePermission,
  syncReminders,
} from "@/lib/notifications"
import { afterFirstContent } from "@/lib/perf"
import { onEngineEvent, useSessionTicker } from "@/lib/sessionEngine"
import { promptAllDone } from "@/lib/sessionFlow"
import { hydration, useStore } from "@/lib/store"
import { colors } from "@/theme"

// oxlint-disable-next-line unicorn/prefer-top-level-await -- Metro/Hermes bundles have no top-level await, and module evaluation must not wait for the splash
SplashScreen.preventAutoHideAsync().catch(() => {})
// oxlint-disable-next-line unicorn/prefer-top-level-await -- Metro/Hermes bundles have no top-level await, and module evaluation must not wait for the system UI
SystemUI.setBackgroundColorAsync(colors.bg).catch(() => {})

// Native dark theme: no white flash between screens, dark system chrome (headers, sheets, glass).
const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
}
// iOS 26: transparent native header → Liquid Glass buttons + scroll-edge effect, content scrolls underneath
// (scroll views use `scrollInsets`). Android: flat black Material header.
const headerOptions = IOS
  ? {
      headerTransparent: true,
      headerTintColor: colors.text,
      headerShadowVisible: false,
      headerBackButtonDisplayMode: "minimal" as const,
    }
  : {
      headerStyle: { backgroundColor: colors.bg },
      headerTintColor: colors.text,
      headerShadowVisible: false,
    }
/** Cleanup of an effect that had nothing to set up. */
const noCleanup = () => {}

/** Waits for the persisted state. Never hangs on the splash: a storage error starts fresh. */
function useHydrated() {
  const [hydrated, setHydrated] = useState(() => useStore.persist.hasHydrated() || hydration.failed)

  useEffect(() => {
    if (hydrated) {
      return noCleanup
    }

    const done = () => {
      setHydrated(true)
    }
    const unsub = useStore.persist.onFinishHydration(done)

    hydration.listeners.add(done)

    // it may have finished between the first render and this effect
    if (useStore.persist.hasHydrated() || hydration.failed) {
      done()
    }

    return () => {
      unsub()
      hydration.listeners.delete(done)
    }
  }, [hydrated])

  return hydrated
}

/** Every exercise image used in a workout, deduplicated. */
function workoutFrameUrls() {
  const { workouts, customExercises } = useStore.getState()
  const urls = workouts.flatMap((w) =>
    w.exercises.flatMap((e) => frameUrls(findExercise(e.exerciseId, customExercises))),
  )

  return [...new Set(urls)]
}

/**
 * Warms the image cache for every exercise used in a workout so the gym works offline (low priority).
 * Runs again when the onboarding ends, since that is when a fresh install gets its workouts.
 */
function useWorkoutImagePrefetch(enabled: boolean) {
  useEffect(() => {
    if (!enabled) {
      return noCleanup
    }

    return afterFirstContent(() => {
      const urls = workoutFrameUrls()

      if (urls.length > 0) {
        Image.prefetch(urls, "disk").catch(() => {})
      }
    }, 2000)
  }, [enabled])
}

/** Notification taps, reminder re-syncs and the startup work the first screen does not need. */
function useBackgroundServices(hydrated: boolean) {
  const router = useRouter()
  const pathname = usePathname()
  const handleResponse = useEffectEvent((response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data ?? {}

    if (data.kind === "supplement" && typeof data.supplementId === "string") {
      if (response.actionIdentifier === ACTION_TAKEN) {
        // counts for the day the reminder fired, even if tapped after midnight
        useStore
          .getState()
          .markTaken(data.supplementId, dateKey(response.notification.date || Date.now()))
      }

      if (pathname !== "/") {
        router.navigate("/")
      }
    } else if (data.kind === "workout") {
      if (pathname !== "/") {
        router.navigate("/")
      }
    } else if (
      (data.kind === "rest" || data.kind === "timed") &&
      useStore.getState().active &&
      pathname !== "/session" &&
      pathname !== "/picker"
    ) {
      router.navigate("/session")
    }
  })

  useEffect(() => {
    if (!hydrated) {
      return noCleanup
    }

    SplashScreen.hideAsync().catch(() => {})
    // Nothing below is needed to draw the first screen: run it once that frame is on screen.
    let cancelled = false
    const cancelAudio = afterFirstContent(() => {
      void initAudio()
    })
    const setUpNotifications = async () => {
      await configureNotifications()

      // the onboarding asks on its last step, once the user knows what the notifications are for
      if (useStore.getState().onboarded) {
        await ensurePermission()
      }

      if (!cancelled) {
        await syncReminders(useStore.getState(), true)
      }

      const last = Notifications.getLastNotificationResponse()

      if (last && !cancelled) {
        handleResponse(last)
        Notifications.clearLastNotificationResponse()
      }
    }
    const cancelNotifications = afterFirstContent(() => {
      setUpNotifications().catch(() => {})
    })
    // Re-sync reminders when something that may affect them changes (the signature check skips no-ops).
    // `settings` covers `settings.language`: the reminders and their action buttons are re-made in the new language.
    let timer: ReturnType<typeof setTimeout> | undefined
    const unsub = useStore.subscribe((s, prev) => {
      if (
        s.supplements === prev.supplements &&
        s.schedule === prev.schedule &&
        s.workouts === prev.workouts &&
        s.settings === prev.settings
      ) {
        return
      }

      clearTimeout(timer)
      timer = setTimeout(() => {
        void syncReminders(useStore.getState())
      }, 800)
    })
    // Back from the system settings (permission granted? device language changed?) or after a long pause: re-sync.
    const appState = AppState.addEventListener("change", (st) => {
      if (st === "active") {
        void syncReminders(useStore.getState())
      }
    })
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      handleResponse(r)

      try {
        Notifications.clearLastNotificationResponse()
      } catch {
        // not available on this platform: nothing to clear
      }
    })

    return () => {
      cancelled = true
      cancelAudio()
      cancelNotifications()
      clearTimeout(timer)
      unsub()
      appState.remove()
      sub.remove()
    }
  }, [hydrated])
}

export default function RootLayout() {
  const t = useT()
  const hydrated = useHydrated()
  const onboarded = useStore((s) => s.onboarded)
  const router = useRouter()
  const pathname = usePathname()

  useSessionTicker()

  const onAllDone = useEffectEvent(() => {
    setTimeout(() => {
      promptAllDone(router, pathname === "/session")
    }, 250)
  })

  useEffect(
    () =>
      onEngineEvent((e) => {
        if (e === "all-done") {
          onAllDone()
        }
      }),
    [],
  )
  useBackgroundServices(hydrated)
  useWorkoutImagePrefetch(hydrated && onboarded)

  if (!hydrated) {
    return null
  }

  return (
    <ThemeProvider value={theme}>
      {/* oxlint-disable-next-line react/style-prop-object -- expo-status-bar's `style` is a "light" | "dark" | "auto" string, not a style object */}
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          ...headerOptions,
          headerBackTitle: t.common.back,
          headerTitleStyle: { fontWeight: "700", fontSize: 17 },
          contentStyle: { backgroundColor: colors.bg },
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: "fade" }} />
        {/* First launch (and after a reset): the tabs redirect here until the setup is done. */}
        <Stack.Screen
          name="onboarding"
          options={{ headerShown: false, gestureEnabled: false, animation: "fade" }}
        />
        <Stack.Screen name="workout/[id]" options={{ title: "" }} />
        <Stack.Screen name="exercise/[id]" options={{ title: "" }} />
        <Stack.Screen
          name="picker"
          options={{
            title: t.library.pickerTitle,
            presentation: "modal",
            animation: "slide_from_bottom",
            headerTransparent: false,
          }}
        />
        <Stack.Screen
          name="reorder"
          options={{
            title: t.editor.reorder,
            presentation: "modal",
            animation: "slide_from_bottom",
            headerTransparent: false,
            // a downward drag moves an exercise, it must not dismiss the sheet
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="session"
          options={{ headerShown: false, gestureEnabled: false, animation: "slide_from_bottom" }}
        />
        <Stack.Screen name="summary/[id]" options={{ title: "" }} />
        <Stack.Screen
          name="supplement/[id]"
          options={{ title: "", presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="custom-exercise"
          options={{
            title: t.customExercise.title,
            presentation: "modal",
            animation: "slide_from_bottom",
          }}
        />
      </Stack>
    </ThemeProvider>
  )
}
