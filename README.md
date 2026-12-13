# Forge

A personal workout app (Expo SDK 58 / React Native): today's workout on launch, custom workouts,
a weekly schedule, a library of 880 animated exercises, guided sessions with a rest timer, history
and supplement reminders (whey, creatine…). English and French.

The first launch (and Settings → Reset everything) opens a short setup in the device language: unit
and rest, then the week day by day (each day gets its own workout, built from the library, or is a
rest day; all seven must be planned), then reminders. There are no ready-made programs: every
workout is the user's own.

## Run in development (emulator)

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_8   # if the emulator is not running
pnpm install
pnpm android              # native build + install + Metro
```

After the first build, `pnpm start` is enough as long as native dependencies don't change.

## Languages

English by default, French translation. The app follows the device language (and the per-app
language of Android 13+ / iOS settings); Settings → Language overrides it.

- Every UI string lives in `src/i18n/{en,fr}/<namespace>.ts`. English is the source; the French
  files are typed against it, so a missing or extra key fails the typecheck.
- Components use `useT()` / `useLocale()`; code outside React uses `getT()` / `currentLocale()`.
- Dates and numbers: `src/lib/format.ts` (`longDate`, `shortDate`, `formatNumber`… take a locale).
- `react/jsx-no-literals` forbids text written directly in JSX.
- Exercise names: free-exercise-db is English; `src/data/exercise-names.fr.json` gives every one
  its French gym name (`exerciseLabel(ex, locale)`). The library is sorted by name in the current
  language, and search matches the names and the muscle / equipment / category labels in every
  language. Instructions stay in English. A custom exercise keeps the name the user typed.
- Adding a language: add it to `LOCALES` in `src/i18n/core.ts`, create `src/i18n/<code>/`, add an
  `exercise-names.<code>.json` to `NAMES` in `src/lib/exercises.ts`, and add the language to
  `supportedLocales` of the `expo-localization` plugin in `app.json`.

## Tooling

pnpm 12 (hoisted `node_modules`: pnpm's nested paths exceed CMake's limits on Windows), Turborepo
to run and cache the checks.

```powershell
pnpm check              # turbo: lint + format + typecheck + tests + knip (cached)
pnpm lint               # oxlint, type-aware (tsrs) — oxlint.config.mts
pnpm format:fix         # oxfmt — oxfmt.config.mts
pnpm typecheck          # tsc --noEmit
pnpm test:unit          # vitest — src/**/__tests__/*.test.ts
pnpm knip               # unused files / exports / dependencies
```

- oxlint: `correctness`, `suspicious`, `pedantic` and `perf` categories as errors, plus strict
  rules (`strict-boolean-expressions`, `no-floating-promises`, `no-unsafe-*`…) and the JS plugins
  `eslint-plugin-expo` (Expo rules), `eslint-plugin-react-hooks` (React Compiler rules) and
  `@stylistic/eslint-plugin`. An `oxlint-disable` must name a rule and give a reason.
- `pnpm-workspace.yaml`: 7-day `minimumReleaseAge` (except Expo SDK packages and oxc tools),
  install scripts allowed case by case.

## Startup performance

```powershell
pnpm bench:startup -Label after -Runs 12   # on a connected device / emulator, release build
```

The script kills the app, cold-starts it (`am start -W`) and reads logcat: **TTID** (Android's
first frame) and **TTFC** (first React content, `[perf] first-content` log). Results go to a CSV.

Measured on a Pixel 8 emulator (x86_64, release build, 24 alternating cold starts before / after):

| Median (p90) | Before           | After          |
| ------------ | ---------------- | -------------- |
| TTID         | 1,072 ms (1,437) | 836 ms (1,039) |
| TTFC         | 908 ms (1,070)   | 717 ms (819)   |

- Lazy tabs (`LazyTab`): only Today mounts at startup; the others preload in the background after
  the first render.
- Synchronous store hydration (`getItemSync`) and batched SQLite writes (300 ms, flushed when the
  app goes to the background) — `src/lib/persistStorage.ts`.
- `inlineRequires` in `metro.config.js`: a module is evaluated when it is first used.
- Non-critical work (audio, notifications, image prefetch) runs after the first render
  (`afterFirstContent` in `src/lib/perf.ts`).
- `KeyboardProvider` only on screens with text input (`KeyboardScreen`).
- Ionicons font embedded in the APK (`expo-font` plugin): icons show without loading.
- Release: R8 + resource shrinking, uncompressed Hermes bundle (mmap), `arm64-v8a` + `x86_64` ABIs.

## Standalone APK (phone)

```powershell
cd android; .\gradlew.bat app:assembleRelease -x lint -x test
# -> android\app\build\outputs\apk\release\app-release.apk
```

Signed with the debug key: fine to sideload on your own phone (allow "unknown sources"), not for
the Play Store.

## Structure

- `src/app/` — screens (Expo Router): `(tabs)/`, session `session.tsx`, editor `workout/[id].tsx`…
- `src/i18n/` — translations and language hooks
- `src/lib/store.ts` — persisted state (zustand + `expo-sqlite/kv-store`), split into slices in `src/lib/storeSlices/`
- `src/components/{session,today,settings,history,workouts,editor,ui}/` — screen building blocks
- `src/lib/sessionEngine.ts` — rest timer / timed sets (timestamp based)
- `src/lib/notifications.ts` — supplement and workout reminders, rest-end notification
- `src/lib/sessionFlow.ts` — finishing / discarding a session (confirmations, navigation to the summary)
- `src/components/native/` — native `@expo/ui` components (Material 3 switch and time picker on Android, SwiftUI on iOS)
- `src/components/ActionSheet.tsx` — native bottom sheet (`@expo/ui` `BottomSheet` + `RNHostView`)
- `plugins/withDarkDialogs.js` — config plugin: dark theme + lime accent for Android `Alert`s
- `src/data/exercises.json` — library from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain); images are loaded from GitHub then cached

## Design

- Minimal screens: pure black, typography and hairlines; lime is reserved for the primary action
  and completed sets.
- Session "focus" mode: progress ring (`react-native-svg`), JetBrains Mono digits (embedded with the
  `expo-font` plugin), "Next" block, −15 / +15 / Skip buttons.

## iOS 26 — Liquid Glass

- Tab bar: `NativeTabs` → Liquid Glass drawn by the system, minimizes on scroll (`minimizeBehavior`).
- Headers: transparent on iOS with content scrolling underneath (`scrollInsets` in `src/lib/layout.ts`);
  native header buttons via `Stack.Toolbar` (favorite, prominent lime "Start" button).
- Floating controls: `src/components/native/Glass(.ios).tsx` (`expo-glass-effect`) — pill buttons,
  round buttons, session timer (−15 / +15 / Skip), floating timer bar. Automatic solid fallback on
  Android, iOS < 26 and with "Reduce Transparency".
- Bottom sheets: the system (glass) sheet on iOS.
- Never put `opacity < 1` on a `Glass` or any of its parents (the glass stops rendering).

iOS build: needs a Mac with Xcode 26 (`pnpm ios`) or EAS Build (`eas build -p ios`).

## Expo stack

Expo Router + `NativeTabs`, `@expo/ui`, `expo-symbols`, `expo-image`, `expo-audio`,
`expo-notifications` (exact alarms), `expo-sqlite/kv-store`, `expo-localization`,
`expo-navigation-bar`, `react-native-keyboard-controller`, React Compiler and typed routes. The
`android/` folder is generated (CNG): after changing `app.json` or a plugin, run
`pnpm exec expo prebuild --platform android`.

## Windows prerequisites

Long paths enabled (`LongPathsEnabled = 1`): without it, React Native's C++ build exceeds the
260-character path limit.
