import { en } from "./en"
import { fr } from "./fr"

/**
 * Widens the English dictionary to plain `string`s: a function like `(n) => (n === 1 ? "1 set" : "sets")`
 * would otherwise be typed as returning those exact English words, and reject every translation.
 */
type Widen<T> = T extends (...args: infer A) => string
  ? (...args: A) => string
  : T extends string
    ? string
    : { [K in keyof T]: Widen<T[K]> }

/** Every UI string of the app. English is the source; other locales must provide the same keys. */
export type Messages = Widen<typeof en>

export const LOCALES = ["en", "fr"] as const

export type Locale = (typeof LOCALES)[number]

/** "system" follows the device language. */
export type LanguageSetting = "system" | Locale

const MESSAGES: Record<Locale, Messages> = { en, fr }
const isLocale = (code: string | null | undefined): code is Locale =>
  LOCALES.some((l) => l === code)

/** The app's language: the user's choice, else the device language when supported, else English. */
export function resolveLocale(
  setting: LanguageSetting,
  deviceLanguage: string | null | undefined,
): Locale {
  if (setting !== "system") {
    return setting
  }

  return isLocale(deviceLanguage) ? deviceLanguage : "en"
}

export function messagesFor(locale: Locale): Messages {
  return MESSAGES[locale]
}
