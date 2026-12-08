// https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require("expo/metro-config")
const config = getDefaultConfig(__dirname)

// Inline requires: a module is evaluated the first time it is used instead of when the bundle loads,
// so the cold start only runs the code the first screen needs (React Native's default; Expo turns it off).
config.transformer.getTransformOptions = () =>
  Promise.resolve({
    transform: { experimentalImportSupport: true, inlineRequires: true },
  })

module.exports = config
