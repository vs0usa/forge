import { getLocales, useLocales } from "expo-localization"
import { itemAt } from "@/lib/guards"
import { useStore } from "@/lib/store"
import { messagesFor, resolveLocale, type Locale, type Messages } from "./core"

/** Current app language; re-renders when the setting or the device language changes. */
export function useLocale(): Locale {
  const setting = useStore((s) => s.settings.language)
  const locales = useLocales()

  return resolveLocale(setting, itemAt(locales, 0)?.languageCode)
}

/** Strings of the current language, for components. */
export function useT(): Messages {
  return messagesFor(useLocale())
}

/** Current app language outside React (alerts, notifications, store actions). */
export function currentLocale(): Locale {
  return resolveLocale(useStore.getState().settings.language, itemAt(getLocales(), 0)?.languageCode)
}

/** Strings of the current language outside React. */
export function getT(): Messages {
  return messagesFor(currentLocale())
}
