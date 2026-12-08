This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This project uses **pnpm 12** (`packageManager` in `package.json`, hoisted `node_modules`). Use `pnpm exec` / `pnpm dlx`, never `npx` (it resolves the wrong binaries with pnpm's shims).

```bash
pnpm exec expo install <package>  # ALWAYS use instead of pnpm add — resolves SDK-compatible versions
pnpm exec expo install --fix      # fix incompatible package versions
pnpm start                        # start the dev server
pnpm check                        # turbo: lint + format + typecheck + unit tests + knip (cached)
pnpm lint / pnpm lint:fix         # oxlint (type-aware, strict; config in oxlint.config.mts)
pnpm format / pnpm format:fix     # oxfmt (config in oxfmt.config.mts)
pnpm typecheck                    # tsc --noEmit
pnpm test:unit                    # vitest (src/**/__tests__/*.test.ts)
pnpm knip                         # unused files / exports / dependencies
pnpm doctor                       # expo-doctor
pnpm bench:startup -Label <name>  # cold-start benchmark on a connected device (release build)
```

Run `pnpm check` before declaring any task done. Lint disables must be targeted and justified:
`// oxlint-disable-next-line <rule> -- <reason>`.

## Languages (i18n)

The app is English-first with a French translation. Never hardcode UI text: add keys to both `src/i18n/en/<namespace>.ts` and `src/i18n/fr/<namespace>.ts` (the French file is typed against the English one), then read them with `useT()` in components or `getT()` outside React. Dates and numbers go through `src/lib/format.ts` with a locale (`useLocale()` / `currentLocale()`). `react/jsx-no-literals` enforces this for JSX text; visible props (`accessibilityLabel`, `placeholder`, labels) must be translated too. Code, comments, docs and commit messages are in English.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `pnpm dlx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `pnpm exec expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
