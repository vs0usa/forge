import type { ReactNode } from "react"
import { KeyboardProvider } from "react-native-keyboard-controller"

/**
 * Screens with text inputs get their own keyboard provider instead of one around the whole app:
 * keyboard-controller pulls in Reanimated + Worklets, which then load when such a screen opens
 * rather than on every cold start (measured: ~65 ms of launch time on the Pixel 8 emulator).
 */
export function KeyboardScreen({ children }: { children: ReactNode }) {
  return <KeyboardProvider>{children}</KeyboardProvider>
}
