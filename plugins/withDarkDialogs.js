/**
 * Forces the Android app theme to dark (the app is dark-only) so native dialogs
 * (Alert.alert, pickers) match, and tints their buttons with the accent color.
 */
const { withAndroidStyles, withAndroidColors, AndroidConfig } = require("expo/config-plugins")
const ACCENT = "#C6F432"
const SURFACE = "#16171B"

/** @typedef {import("expo/config-plugins").AndroidConfig.Resources.ResourceItemXML} ResourceItemXML */
/** @typedef {import("expo/config-plugins").AndroidConfig.Resources.ResourceGroupXML} ResourceGroupXML */

/**
 * A `<style>` as parsed from styles.xml: `item` is missing when the style has no children.
 * @typedef {{ $: ResourceGroupXML["$"], item?: ResourceItemXML[] }} StyleXML
 */

/**
 * @param {StyleXML} style
 * @param {string} name
 * @param {string} value
 */
function setItem(style, name, value) {
  style.item = (style.item ?? []).filter((i) => i.$.name !== name)
  style.item.push({ $: { name }, _: value })
}

/** @type {import("expo/config-plugins").ConfigPlugin} */
module.exports = function withDarkDialogs(config) {
  const withColors = withAndroidColors(config, (c) => {
    c.modResults = AndroidConfig.Colors.assignColorValue(c.modResults, {
      name: "forgeAccent",
      value: ACCENT,
    })
    c.modResults = AndroidConfig.Colors.assignColorValue(c.modResults, {
      name: "forgeDialogSurface",
      value: SURFACE,
    })

    return c
  })

  return withAndroidStyles(withColors, (c) => {
    const styles = c.modResults.resources.style ?? []
    const app = styles.find((s) => s.$.name === "AppTheme")

    if (app) {
      app.$.parent = "Theme.AppCompat.NoActionBar"
      setItem(app, "alertDialogTheme", "@style/ForgeAlertDialog")
      setItem(app, "android:alertDialogTheme", "@style/ForgeAlertDialog")
    }

    /** @type {ResourceGroupXML} */
    const dialog = {
      $: { name: "ForgeAlertDialog", parent: "Theme.AppCompat.Dialog.Alert" },
      item: [],
    }

    setItem(dialog, "colorAccent", "@color/forgeAccent")
    setItem(dialog, "android:background", "@color/forgeDialogSurface")
    setItem(dialog, "android:textColorPrimary", "#F2F3F5")
    c.modResults.resources.style = [
      ...styles.filter((s) => s.$.name !== "ForgeAlertDialog"),
      dialog,
    ]

    return c
  })
}
