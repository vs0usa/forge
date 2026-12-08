/** First-launch setup. Workout and supplement names are created in the current language, then they are the user's data. */
export const onboarding = {
  /** "Step 2 of 5" (accessibility). */
  stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
  continue: "Continue",
  skip: "Skip",
  finish: "Let's go",

  // welcome
  welcomeTitle: "Forge",
  welcomeText: "Plan your workouts, follow them set by set, and never miss a rest or a supplement.",
  getStarted: "Get started",
  language: "Language",

  // basics
  basicsTitle: "Your basics",
  basicsText: "You can change all of this later in Settings.",
  unit: "Weight unit",
  rest: "Rest between sets",
  restHint: "Default for new exercises",

  // program
  programTitle: "Your program",
  programText: "Start from a template you can edit, or build your own workout.",
  choices: {
    own: { title: "Build my own", text: "Pick exercises from the library of 880" },
    ppl: { title: "Push / Pull / Legs", text: "3 workouts · chest & shoulders, back, legs" },
    upperLower: { title: "Upper / Lower", text: "2 workouts · upper body, lower body" },
    fullBody: { title: "Full body", text: "1 workout · the whole body each time" },
    later: { title: "Later", text: "Start with an empty program" },
  },
  workoutNames: {
    push: "Push",
    pull: "Pull",
    legs: "Legs",
    upper: "Upper body",
    lower: "Lower body",
    fullBody: "Full body",
  },
  ownName: "Workout name",
  ownNamePlaceholder: "My workout",
  addExercises: "Add exercises",
  addMore: "Add more",
  noExercises: "No exercises yet. You can also add them later.",
  templateHint: "Loads start at 0: enter yours during the first workout.",
  /** "5 exercises" */
  exerciseCount: (n: number) => (n === 1 ? "1 exercise" : `${n} exercises`),

  // schedule
  scheduleTitle: "Training days",
  scheduleText: "Your workouts take turns on these days. The other days are rest days.",
  /** "3 days a week" */
  daysPerWeek: (n: number) => (n === 1 ? "1 day a week" : `${n} days a week`),
  noDays: "No day picked: you'll start your workouts yourself.",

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
