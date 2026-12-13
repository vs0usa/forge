/** First-launch setup. Workout and supplement names are created in the current language, then they are the user's data. */
export const onboarding = {
  /** "Step 2 of 5" (accessibility). */
  stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
  continue: "Continue",
  finish: "Let's go",

  // welcome
  welcomeTitle: "Forge",
  welcomeText: "Plan your workouts, follow them set by set, and never miss a rest or a supplement.",
  getStarted: "Get started",

  // basics
  basicsTitle: "Your basics",
  basicsText: "You can change all of this later in Settings.",
  unit: "Weight unit",
  rest: "Rest between sets",
  restHint: "Default for new exercises",

  // week
  weekTitle: "Your week",
  weekText:
    "Plan each day: build its workout, or make it a rest day. Sets, reps and loads can be adjusted later.",
  notPlanned: "To plan",
  workout: "Workout",
  workoutName: "Workout name",
  addExercises: "Add exercises",
  addMore: "Add more",
  noExercises: "Add at least one exercise.",
  /** "5 exercises" */
  exerciseCount: (n: number) => (n === 1 ? "1 exercise" : `${n} exercises`),
  /** Continue button while days are missing: "2 days left to plan" */
  daysLeft: (n: number) => (n === 1 ? "1 day left to plan" : `${n} days left to plan`),

  // reminders
  remindersTitle: "Reminders",
  remindersText: "Forge can remind you of your workouts and supplements. Everything works offline.",
  workoutReminder: "Remind me on training days",
  supplementsTitle: "Supplements",
  supplementsHint: "Daily reminder, editable on the Today tab.",
  supplements: {
    creatine: { name: "Creatine", dose: "5 g" },
    whey: { name: "Whey", dose: "30 g" },
    vitaminD: { name: "Vitamin D", dose: "1 capsule" },
    omega3: { name: "Omega-3", dose: "2 capsules" },
    magnesium: { name: "Magnesium", dose: "300 mg" },
  },
  permissionHint: "Your phone will ask for permission to send notifications.",
}
