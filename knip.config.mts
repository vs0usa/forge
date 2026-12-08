import type { KnipConfig } from "knip"

const config: KnipConfig = {
  entry: [
    // Expo Router screens and layouts (loaded by file name, default export).
    "src/app/**/*.tsx!",
    // Config plugins referenced from app.json.
    "plugins/*.js!",
  ],
  project: ["src/**/*.{ts,tsx}!", "plugins/**/*.js!", "*.config.{ts,mts,js}"],
  ignoreDependencies: [
    // Resolved by oxlint itself for its type-aware rules (`options.typeAware`).
    "tsrs",
    // Font files embedded by the expo-font plugin (paths in app.json).
    "@expo-google-fonts/jetbrains-mono",
    // Inferred by knip's Expo plugin from app.json; this app does not ship OTA updates.
    "expo-updates",
  ],
}

export default config
