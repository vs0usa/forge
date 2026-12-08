export const notifications = {
  /** Android notification channels (shown in the system settings). */
  remindersChannel: "Reminders (supplements, workouts)",
  timerChannel: "Rest timer",
  /** Action button on a supplement reminder. */
  taken: "Taken ✓",
  /** The supplement name arrives lowercased. */
  supplementBody: (name: string) => `Time to take your ${name}!`,
  workoutTitle: (name: string) => `🏋️ It's ${name === "" ? "workout" : name} day!`,
  workoutBody: (exercises: number, minutes: number) =>
    `${exercises === 1 ? "1 exercise" : `${exercises} exercises`} · ~${minutes} min. Let's go 💪`,
  testTitle: "🔔 Forge test",
  testBody: "Notifications are working!",
}
