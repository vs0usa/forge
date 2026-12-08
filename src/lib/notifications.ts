import * as Notifications from "expo-notifications"
import { Platform } from "react-native"
import { currentLocale, getT } from "@/i18n"
import { messagesFor, type Locale } from "@/i18n/core"
import { parseTime } from "./format"
import { isNonEmpty } from "./guards"
import { estimateWorkoutMinutes, type State } from "./store"
import { uiState } from "./uiState"

const SUPPLEMENT_CATEGORY = "supplement"

export const ACTION_TAKEN = "taken"

const REMINDER_KINDS = new Set(["supplement", "workout"])
const TIMER_KINDS = new Set(["rest", "timed"])

/** The `kind` we put in every notification's data ("" when missing). */
function kindOf(data: Record<string, unknown> | null | undefined): string {
  const kind = data?.kind

  return typeof kind === "string" ? kind : ""
}

let configured = false

export async function configureNotifications() {
  if (configured) {
    return
  }

  configured = true
  Notifications.setNotificationHandler({
    handleNotification: (n) => {
      // On the session screen the big timer + beeps already say it: no banner. Elsewhere in the app, show it.
      const isTimer = TIMER_KINDS.has(kindOf(n.request.content.data))
      const hide = isTimer && uiState.sessionFocused

      return Promise.resolve({
        shouldPlaySound: !isTimer,
        shouldSetBadge: false,
        shouldShowBanner: !hide,
        shouldShowList: !hide,
      })
    },
  })

  await registerLocalized(currentLocale())
}

/** Language the Android channels and the action buttons were last registered in. */
let registeredLocale: Locale | null = null

/** (Re-)registers what carries UI text outside the notifications themselves: Android channel names, action buttons. */
async function registerLocalized(locale: Locale) {
  if (locale === registeredLocale) {
    return
  }

  const t = messagesFor(locale).notifications

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reminders", {
      name: t.remindersChannel,
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250],
    })
    await Notifications.setNotificationChannelAsync("timer", {
      name: t.timerChannel,
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 400, 200, 400],
    })
  }

  await Notifications.setNotificationCategoryAsync(SUPPLEMENT_CATEGORY, [
    { identifier: ACTION_TAKEN, buttonTitle: t.taken, options: { opensAppToForeground: true } },
  ])
  registeredLocale = locale
}

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync()

  if (current.granted) {
    return true
  }

  if (!current.canAskAgain) {
    return false
  }

  const res = await Notifications.requestPermissionsAsync()

  return res.granted
}

async function cancelReminders() {
  const all = await Notifications.getAllScheduledNotificationsAsync()

  await Promise.all(
    all
      .filter((n) => REMINDER_KINDS.has(kindOf(n.content.data)))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  )
}

type ReminderState = Pick<State, "supplements" | "schedule" | "workouts" | "settings">

/** Only what changes the scheduled reminders (so editing sets/reps doesn't reschedule everything). */
function reminderSignature(state: ReminderState, granted: boolean, locale: Locale): string {
  const wr = state.settings.workoutReminder
  const days = wr.enabled
    ? [0, 1, 2, 3, 4, 5, 6].map((d) => {
        const w = state.workouts.find((x) => x.id === state.schedule[String(d)])

        return w ? [w.id, w.name, w.exercises.length, estimateWorkoutMinutes(w)] : null
      })
    : null
  const sups = state.supplements.map((x) => [x.id, x.name, x.dose, x.times, x.days, x.enabled])

  return JSON.stringify([granted, locale, wr, days, sups])
}

let lastSignature: string | null = null
let queue: Promise<void> = Promise.resolve()

/**
 * Rebuilds every supplement + workout reminder from the current state, in the current language
 * (a language change re-makes them, and their action buttons). Calls are serialized.
 */
export function syncReminders(state: ReminderState, force = false): Promise<void> {
  queue = queue.then(() => doSync(state, force)).catch(() => {})

  return queue
}

async function doSync(state: ReminderState, force: boolean) {
  const perm = await Notifications.getPermissionsAsync()
  const locale = currentLocale()
  const sig = reminderSignature(state, perm.granted, locale)

  if (!force && sig === lastSignature) {
    return
  }

  lastSignature = sig
  // Action buttons in the new language; a failure only leaves the old labels, reminders still get rebuilt.
  await registerLocalized(locale).catch(() => {})
  await cancelReminders()

  if (!perm.granted) {
    return
  }

  const t = messagesFor(locale).notifications
  const jobs: Array<Promise<string>> = []

  for (const sup of state.supplements) {
    if (!sup.enabled || sup.days.length === 0) {
      continue
    }

    for (const time of sup.times) {
      const { hour, minute } = parseTime(time)
      const content: Notifications.NotificationContentInput = {
        title: `💊 ${sup.name}${sup.dose ? ` · ${sup.dose}` : ""}`,
        body: t.supplementBody(sup.name.toLowerCase()),
        data: { kind: "supplement", supplementId: sup.id },
        categoryIdentifier: SUPPLEMENT_CATEGORY,
      }

      if (sup.days.length === 7) {
        jobs.push(
          Notifications.scheduleNotificationAsync({
            content,
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              hour,
              minute,
              channelId: "reminders",
            },
          }),
        )
      } else {
        for (const d of sup.days) {
          jobs.push(
            Notifications.scheduleNotificationAsync({
              content,
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                weekday: d + 1,
                hour,
                minute,
                channelId: "reminders",
              },
            }),
          )
        }
      }
    }
  }

  const wr = state.settings.workoutReminder

  if (wr.enabled) {
    const { hour, minute } = parseTime(wr.time)

    for (let d = 0; d < 7; d++) {
      const w = state.workouts.find((x) => x.id === state.schedule[String(d)])

      if (!w) {
        continue
      }

      jobs.push(
        Notifications.scheduleNotificationAsync({
          content: {
            title: t.workoutTitle(w.name),
            body: t.workoutBody(w.exercises.length, estimateWorkoutMinutes(w)),
            data: { kind: "workout", workoutId: w.id },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: d + 1,
            hour,
            minute,
            channelId: "reminders",
          },
        }),
      )
    }
  }

  await Promise.all(jobs)
}

/** Fires when a rest or a timed set ends, even with the screen off. */
export async function scheduleTimerEnd(
  seconds: number,
  kind: "rest" | "timed",
  title: string,
  body: string,
): Promise<string | null> {
  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { kind },
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round(seconds)),
        channelId: "timer",
      },
    })
  } catch {
    return null
  }
}

export async function cancelNotification(id: string | null | undefined) {
  if (!isNonEmpty(id)) {
    return
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(id)
  } catch {
    // already fired or gone
  }
}

/** Removes every pending rest / timed-set notification (e.g. a session was abandoned). */
export async function cancelTimerNotifications() {
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync()

    await Promise.all(
      all
        .filter((n) => TIMER_KINDS.has(kindOf(n.content.data)))
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    )
  } catch {
    // ignore
  }
}

export async function sendTestNotification() {
  const t = getT().notifications

  await Notifications.scheduleNotificationAsync({
    content: {
      title: t.testTitle,
      body: t.testBody,
      data: { kind: "test" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 3,
      channelId: "reminders",
    },
  })
}
