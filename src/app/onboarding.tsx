import { useRouter } from "expo-router"
import { useEffect, useState } from "react"
import { BackHandler, View } from "react-native"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { Draft } from "@/components/onboarding/draft"
import type { Workout } from "@/lib/types"
import { KeyboardScreen } from "@/components/KeyboardScreen"
import { BasicsStep, WelcomeStep } from "@/components/onboarding/IntroSteps"
import { RemindersStep, ScheduleStep } from "@/components/onboarding/PlanSteps"
import { ProgramStep } from "@/components/onboarding/ProgramStep"
import { Button, IconButton, ProgressBar, Row } from "@/components/ui"
import { getT, useT } from "@/i18n"
import { ensurePermission } from "@/lib/notifications"
import { buildSupplements, buildTemplate, SUGGESTED_DAYS } from "@/lib/onboarding"
import { markFirstContent } from "@/lib/perf"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"

type Step = "welcome" | "basics" | "program" | "schedule" | "reminders"

const INITIAL: Draft = {
  program: "own",
  ownId: null,
  ownName: "",
  days: [...SUGGESTED_DAYS.own],
  supplements: [],
}

/** Applies the draft: creates the workouts and reminders, plans the week. */
async function applyDraft(draft: Draft) {
  const st = useStore.getState()
  const t = getT()
  let workouts: Workout[] = []

  if (draft.program === "own") {
    const name = draft.ownName.trim() || t.onboarding.ownNamePlaceholder
    const id =
      draft.ownId !== null && st.workouts.some((w) => w.id === draft.ownId)
        ? draft.ownId
        : st.createWorkout()

    st.updateWorkout(id, { name })
  } else {
    // a workout started with "Build my own" before switching to another choice
    if (draft.ownId !== null) {
      st.deleteWorkout(draft.ownId)
    }

    if (draft.program !== "later") {
      workouts = buildTemplate(draft.program, st.settings.defaultRest, t.onboarding.workoutNames)
    }
  }

  const trainingDays = draft.program === "later" ? [] : draft.days
  const supplements = buildSupplements(draft.supplements, t.onboarding.supplements)
  const wantsNotifications =
    supplements.length > 0 || (st.settings.workoutReminder.enabled && trainingDays.length > 0)

  if (wantsNotifications) {
    await ensurePermission().catch(() => false)
  }

  st.finishOnboarding({ workouts, trainingDays, supplements })
}

/** First launch (and after a reset): language, basics, program, week and reminders. */
export default function Onboarding() {
  const t = useT()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [draft, setDraft] = useState<Draft>(INITIAL)
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const steps: Step[] =
    draft.program === "later"
      ? ["welcome", "basics", "program", "reminders"]
      : ["welcome", "basics", "program", "schedule", "reminders"]
  const step = steps[Math.min(index, steps.length - 1)] ?? "welcome"
  const isLast = index >= steps.length - 1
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
            accessibilityLabel={t.onboarding.stepOf(index + 1, steps.length)}
          >
            {index > 0 && <ProgressBar value={index / (steps.length - 1)} height={3} />}
          </View>
          <View style={{ width: 34 }} />
        </Row>
        <KeyboardAwareScrollView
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
          {step === "program" && <ProgramStep draft={draft} onChange={change} />}
          {step === "schedule" && <ScheduleStep draft={draft} onChange={change} />}
          {step === "reminders" && <RemindersStep draft={draft} onChange={change} />}
        </KeyboardAwareScrollView>
        <View style={{ paddingHorizontal: 22, paddingBottom: insets.bottom + spacing.lg }}>
          <Button title={title} onPress={next} disabled={busy} />
        </View>
      </View>
    </KeyboardScreen>
  )
}
