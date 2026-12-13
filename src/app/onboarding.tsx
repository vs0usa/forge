import { useRouter } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { BackHandler, View } from "react-native"
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { Draft } from "@/components/onboarding/draft"
import { KeyboardScreen } from "@/components/KeyboardScreen"
import { BasicsStep, WelcomeStep } from "@/components/onboarding/IntroSteps"
import { RemindersStep } from "@/components/onboarding/RemindersStep"
import { WeekStep } from "@/components/onboarding/WeekStep"
import { Button, IconButton, ProgressBar, Row } from "@/components/ui"
import { getT, useT } from "@/i18n"
import { WEEK_ORDER } from "@/lib/format"
import { ensurePermission } from "@/lib/notifications"
import { buildSupplements, daysToPlan, weekSchedule } from "@/lib/onboarding"
import { markFirstContent } from "@/lib/perf"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"

type Step = "welcome" | "basics" | "week" | "reminders"

const STEPS: readonly Step[] = ["welcome", "basics", "week", "reminders"]
const INITIAL: Draft = { week: {}, supplements: [] }

/** Applies the draft: names the unnamed workouts after their day, plans the week, creates the reminders. */
async function applyDraft(draft: Draft) {
  const st = useStore.getState()
  const t = getT()

  for (const d of WEEK_ORDER) {
    const plan = draft.week[d]
    const workout =
      plan?.kind === "workout" ? st.workouts.find((w) => w.id === plan.workoutId) : undefined

    if (workout && !workout.name.trim()) {
      st.updateWorkout(workout.id, { name: t.dates.dayNames[d] ?? "" })
    }
  }

  const schedule = weekSchedule(draft.week)
  const supplements = buildSupplements(draft.supplements, t.onboarding.supplements)
  const trains = Object.values(schedule).some((id) => id !== null)
  const wantsNotifications =
    supplements.length > 0 || (st.settings.workoutReminder.enabled && trains)

  if (wantsNotifications) {
    await ensurePermission().catch(() => false)
  }

  st.finishOnboarding({ schedule, supplements })
}

/** First launch (and after a reset): basics, the week day by day, and reminders. */
export default function Onboarding() {
  const t = useT()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [draft, setDraft] = useState<Draft>(INITIAL)
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null)
  const workouts = useStore((s) => s.workouts)
  const step = STEPS[Math.min(index, STEPS.length - 1)] ?? "welcome"
  const isLast = index >= STEPS.length - 1
  // every day must be planned (a workout with exercises, or rest) before moving on
  const daysLeft = step === "week" ? daysToPlan(draft.week, workouts).length : 0
  const change = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }))
  }
  const next = () => {
    if (!isLast) {
      setIndex((i) => i + 1)

      return
    }

    setBusy(true)
    const finish = async () => {
      try {
        await applyDraft(draft)
        router.replace("/")
      } catch {
        setBusy(false)
      }
    }

    void finish()
  }

  // the first screen of a fresh install: release the startup work waiting for it
  useEffect(markFirstContent, [])

  // Android back button: previous step (the first step leaves the app as usual)
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (index === 0) {
        return false
      }

      setIndex((i) => i - 1)

      return true
    })

    return () => {
      sub.remove()
    }
  }, [index])

  let title = t.onboarding.continue

  if (step === "welcome") {
    title = t.onboarding.getStarted
  } else if (daysLeft > 0) {
    title = t.onboarding.daysLeft(daysLeft)
  } else if (isLast) {
    title = t.onboarding.finish
  }

  return (
    <KeyboardScreen>
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing.sm }}>
        <Row style={{ height: 44, paddingHorizontal: 14, gap: spacing.md }}>
          {index > 0 ? (
            <IconButton
              icon="chevron-back"
              label={t.common.back}
              onPress={() => {
                setIndex((i) => Math.max(0, i - 1))
              }}
            />
          ) : (
            <View style={{ width: 34 }} />
          )}
          <View
            style={{ flex: 1 }}
            accessible
            accessibilityLabel={t.onboarding.stepOf(index + 1, STEPS.length)}
          >
            {index > 0 && <ProgressBar value={index / (STEPS.length - 1)} height={3} />}
          </View>
          <View style={{ width: 34 }} />
        </Row>
        <KeyboardAwareScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 22,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xl,
          }}
        >
          {step === "welcome" && <WelcomeStep />}
          {step === "basics" && <BasicsStep />}
          {step === "week" && (
            <WeekStep
              draft={draft}
              onChange={change}
              onReveal={(y) => {
                scrollRef.current?.scrollTo({ y, animated: true })
              }}
            />
          )}
          {step === "reminders" && <RemindersStep draft={draft} onChange={change} />}
        </KeyboardAwareScrollView>
        <View style={{ paddingHorizontal: 22, paddingBottom: insets.bottom + spacing.lg }}>
          <Button title={title} onPress={next} disabled={busy || daysLeft > 0} />
        </View>
      </View>
    </KeyboardScreen>
  )
}
