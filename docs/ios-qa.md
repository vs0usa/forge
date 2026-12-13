# iOS QA pass: Forge

You are a QA agent on a Mac. Your job: build Forge, run it on the iOS Simulator, and go through the **whole app** looking for bugs and iOS-specific problems. You report what you find. You do not fix it.

Write your final report in **French** (the owner reads French). Screenshots and file paths stay as they are.

## Ground rules

- **Do not modify app code**, config or dependencies. You only read code, to point at the likely cause of a bug. Never run `git commit`, `git push`, `git reset` or `git checkout -- …`.
- `ios/` does not exist in git: Expo generates it (Continuous Native Generation). Never edit it by hand.
- This is a personal project. Do not use any claude.ai connector (Notion, Linear, Slack, artifacts…). Do not publish anything.
- Be concrete. "Looks off" is not a finding. Give the screen, the steps, what you expected, what you saw, and a screenshot.
- If something blocks you (the build fails, the simulator won't boot), report the exact error and what you tried. Don't loop.

## 1. Setup

Requirements: Xcode with an iOS 26 simulator runtime, Node ≥ 24, pnpm 12 (`corepack enable`; the version is pinned in `package.json`).

```bash
git status                    # note the branch and any uncommitted changes in the report
pnpm install
pnpm exec expo run:ios        # generates ios/, builds, installs on a simulator, starts Metro
```

- Pick a recent iPhone with **iOS 26**, for Liquid Glass and the native tabs. For example: `pnpm exec expo run:ios --device "iPhone 17 Pro"`. List the options with `xcrun simctl list devices available`.
- If you have time at the end, also run a **small screen** (iPhone SE, 3rd generation, or the smallest one available) and repeat the onboarding, the session screen and the workout editor.
- After the first build, `pnpm start` is enough while native dependencies don't change.
- Use `pnpm`, never `npx` (`npx` resolves the wrong binaries with pnpm).

**Check that you have the right code.** On a fresh install, the onboarding must have **4 steps**: Welcome → Basics → **Your week** (7 day cards) → Reminders. The Welcome screen must **not** ask for a language. If you see a language picker or workout templates (Push/Pull/Legs…), you are on old code. Stop and report it.

## 2. Tools

Use whatever UI automation you have. In order of preference:

1. T3 Code device tools (`device_list`, `device_open`, then the `agent-device` command it returns), if available.
2. Otherwise Maestro, idb, or any equivalent tool you can drive.

Plain `xcrun simctl` covers the rest:

| What                       | Command                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| Screenshot                 | `xcrun simctl io booted screenshot qa/<name>.png`                                                   |
| Screen recording           | `xcrun simctl io booted recordVideo qa/<name>.mov` (Ctrl-C to stop)                                 |
| Fresh install (onboarding) | `xcrun simctl uninstall booted dev.sousa.forge`, then `pnpm exec expo run:ios` again                |
| Device language: French    | `xcrun simctl spawn booted defaults write -g AppleLanguages '("fr-FR")'`, then reboot the simulator |
| Device language: English   | same, with `'("en-US")'`                                                                            |
| Large text (Dynamic Type)  | `xcrun simctl ui booted content_size accessibility-extra-extra-extra-large` (reset: `large`)        |
| Push a notification        | `xcrun simctl push booted dev.sousa.forge payload.apns`                                             |
| Open a deep link           | `xcrun simctl openurl booted "forge://"`                                                            |
| App logs                   | `xcrun simctl spawn booted log stream --level debug --predicate 'process == "Forge"'`               |

Put screenshots and videos in a `qa/` folder at the repo root. Don't commit it.

Keep the Metro output and the app log stream open during the whole session. Every red screen, LogBox warning, `console.warn`, unhandled promise rejection or native exception is a finding.

## 3. What to test

Do each area in order. Note what works as well as what doesn't. Test in **French and in English**: do the onboarding in both languages; for the rest, French is enough unless a screen looks suspicious.

### 3.1 Launch

- Cold start: the splash is black, with no white flash between the splash and the first screen.
- The app is dark only, portrait only. Rotate the simulator: nothing should rotate or break.
- Kill the app and relaunch it at several points (mid-onboarding, mid-session, after edits). Data must persist and the app must restart in a sane state.

### 3.2 Onboarding (new: test it closely)

Start from a fresh install.

1. **Welcome**: title, tagline, "Get started". No language picker. The text is in the device language (French on a French simulator, English on an English one).
2. **Basics**: weight unit (kg / lb) and default rest (1 min, 1 min 30, 2 min, 3 min). The choice must stick when you go back and forth.
3. **Your week**: seven cards, Monday → Sunday. Each one shows "To plan" until you decide.
   - The Continue button is **disabled** and reads "7 days left to plan", and the count goes down as days get planned.
   - **Rest** marks the day done (green check) and opens the next unplanned day.
   - **Workout** shows a name field (the placeholder is the day name), an empty exercise list with "Add at least one exercise.", and "Add exercises". A workout day only counts as done once it has **at least one exercise**.
   - Add exercises through the picker. Search, select several, confirm. Back on the week, they must be listed under the day, and the summary line reads "<name> · N exercises".
   - From the picker, create a **custom exercise** (button at the top). It must end up in that day's workout.
   - Remove an exercise with the ✕. With zero exercises left, the day goes back to "not done".
   - Switch a workout day to Rest, then back to Workout: you get a new, empty workout. The old one must not reappear anywhere later.
   - Type a name: the **keyboard must not cover the field**. Check this for Sunday too (bottom of the list). "Done" closes the keyboard. Names are capped at 40 characters.
   - Collapse and expand cards. Only one is open at a time.
   - Go back to Basics and forward again: the week must be kept as it was.
   - An all-rest week must be allowed. So must 7 workout days.
4. **Reminders**: the workout-reminder toggle and the time picker (native SwiftUI) only appear if there is at least one workout day. Supplement chips toggle on and off.
5. **Let's go**: iOS asks for notification permission only if a reminder is on or a supplement was picked. Test both **Allow** and **Don't Allow** on separate fresh installs.
6. **Result**:
   - The Today tab shows today's workout, or a rest day.
   - Workouts tab → the week schedule matches what you planned, day by day.
   - A workout left unnamed is named after its day ("Lundi" / "Monday").
   - Each workout has the exercises you picked.
   - No extra, orphan or empty workout appears in the list.

### 3.3 Language

- Device in French → the app is in French. Device in English → English. Device in German → English (the fallback).
- iOS per-app language: Settings → Forge → Language. If it is offered, it must apply.
- In the app, Settings → Language overrides the device language. Switching it re-renders every tab immediately.
- Look for: untranslated strings, English left in French screens, clipped long French strings, wrong plurals ("1 exercices"), date or number formats.

### 3.4 Tabs and navigation

- Native tab bar (UITabBar, Liquid Glass on iOS 26): Today, Workouts, Library, History, Settings. Check the SF Symbol icons, the labels, the selected state, and that the bar minimizes on scroll down and comes back.
- Edge **swipe back** works on every pushed screen. It must not fight with swipe-to-delete rows or with drag-to-reorder.
- Navigation headers are transparent (Liquid Glass): content scrolls under them, and nothing is hidden behind the header or the tab bar at the top or the bottom of a list.

### 3.5 Today

- Week strip, today's workout card and its Start button, the rest-day view on a rest day, today's supplements (check them off).
- With a session running, the "active session" row appears and takes you back to the session.

### 3.6 Workouts

- Week schedule: tap a day → inline picker (Rest or any workout). Changes apply at once.
- Workout list: tap to edit, long press or "…" for the action sheet (Start / Edit / Duplicate / Delete), swipe left to delete, the delete confirmation, the play button (disabled when the workout has no exercises).
- "New" workout, and "Free session".

### 3.7 Workout editor

- Name, notes, color picker, day chips (a day taken by another workout is drawn dashed).
- The **native toolbar button** at the top right ("Save" for a new workout, "Start" for an existing one) is prominent and tappable, and disabled when it should be.
- Per exercise: the sets / reps / weight / duration steppers. Step fast, step past 99 and 999, type values. **Values must never clip or truncate after a step** (a past iOS bug).
- The mode (reps / time) and rest row must **wrap cleanly at large text sizes** (a past bug).
- **Reorder screen**: drag to reorder. Check for flicker, rows jumping, the order being wrong after the drop, or a conflict with the swipe-back gesture.
- Leave a **new** workout empty and unnamed → it must disappear. Leave one with exercises but no name → it gets a default name.

### 3.8 Library and exercises

- 880 exercises. Scroll fast from top to bottom: watch for jank, blank rows, wrong images.
- Search in French and English, for example "soulevé de terre roumain" and "romanian deadlift" (accent-insensitive: "developpe couche").
- Muscle filter chips, favorites (★).
- Exercise detail: the animation plays, the sections read correctly, the header buttons work.
- Custom exercise: create one, find it in search, use it in a workout, delete it.

### 3.9 Session (the core of the app: be thorough)

- Start from Today, from Workouts, and as a free session.
- Complete sets. Edit reps and weight. Add and delete a set. Add an exercise mid-session through the picker. Remove one. Switch between exercises (strip and focus view).
- **Rest timer**: starts after a set, the mini timer bar, the 3-2-1 beeps if they are on, the end of the rest.
- **Timed set** (for example Plank): starts, counts down, ends.
- Put the app in the background, or lock the simulator, during a rest and during a timed set. A notification must fire at the end. Tapping it must bring you back to the session.
- The screen must stay awake during a session.
- Kill the app mid-session and relaunch. The session is restored: current exercise, completed sets, and a sane timer state.
- Finish → summary screen. Also try finishing with no sets done, discarding, and the "Workout complete 🎉" prompt when every set is done.

### 3.10 History

- List of past sessions, the summary screen, deleting a session, charts and stats, the empty state.

### 3.11 Settings

- **Supplement reminders**: add, edit (name, dose, several times, days, color), toggle, delete. The supplement editor screen's keyboard must not cover its fields.
- **Workout reminder**: toggle, and the time picker (SwiftUI DatePicker, compact).
- **Unit**: switching kg ↔ lb shows a confirmation, then converts every load (workouts, history, running session). Check the numbers.
- Default rest, timer sounds, 3-2-1 beeps, vibration toggles (native SwiftUI switches).
- **Offline**: "Download all" shows progress and finishes. Then turn the Mac's network off and check that exercise animations still show.
- **Test notification**: it arrives about 3 s later. Try it with the app in the foreground and in the background.
- **Notification permission off** (turn it off in iOS Settings → Forge): the "Notifications off" warning appears, and "Enable" takes you to the system settings.
- Supplement notification: the "Taken" action from the notification marks it as taken on Today. Test with a pushed payload or by waiting for a real reminder.
- **Clear history**, then **Reset everything** → the onboarding starts again, from a clean state.

### 3.12 Across the whole app (iOS-specific)

- **Safe areas**: Dynamic Island, home indicator, status bar. Nothing should be hidden or untappable at the screen edges.
- **Keyboard**: every text field stays visible when focused; tapping outside or "Done" closes the keyboard; the keyboard never covers the main button.
- **Dynamic Type**: redo the main screens at the largest accessibility size. Look for clipped text, overlapping, unreachable buttons, broken rows.
- **VoiceOver** (use Accessibility Inspector, or enable VoiceOver in the simulator): buttons have meaningful labels, especially icon-only buttons, the day cards and the steppers.
- **Reduce Transparency** and **Reduce Motion**: glass surfaces fall back to something readable.
- **Small screen** (iPhone SE): onboarding, session, editor.
- Long names: a 40-character workout name, a long custom exercise name, long supplement names. They must truncate, not overflow.
- Deep link `forge://` opens the app without crashing.
- Performance: note any screen that takes more than about 300 ms to open, or that stutters.

## 4. Report

Write `qa/REPORT.md` in French, and give the same summary in chat at the end.

1. **Contexte**: date, branch and commit (`git log -1 --oneline`), uncommitted changes (yes/no), Xcode version, simulator model and iOS version, languages tested.
2. **Résumé**: number of bugs per severity, and the 3 most important ones in one line each.
3. **Bugs**, most severe first. One block per bug:

   ```markdown
   ### [Sévérité] Short title

   - Écran : …
   - Étapes : 1. … 2. … 3. …
   - Attendu : …
   - Constaté : …
   - Fréquence : toujours / parfois (x/y) / une fois
   - Preuve : qa/<capture>.png (or the log excerpt)
   - Piste : src/…/File.tsx:123, only if the cause is reasonably clear from the code
   ```

   Severities:
   - **Bloquant**: a crash, data loss, or a flow that can't be completed.
   - **Majeur**: a feature that is wrong, or a UI that is unusable in a common case.
   - **Mineur**: wrong but avoidable, or a rare case.
   - **Cosmétique**: visual only.

4. **Vérifié OK**: the areas you checked that work, short.
5. **Non testé**: what you couldn't test, and why. Sounds and haptics are unreliable on the simulator, so say so rather than guessing.

When you are done, stop Metro and the log stream. Leave the simulator running unless you are told otherwise.
