import { Platform } from "react-native"

export const IOS = Platform.OS === "ios"

/**
 * iOS: let UIKit inset scroll content for the Liquid Glass bars (floating tab bar, transparent header)
 * so content scrolls underneath them with the system scroll-edge effect. No-op on Android.
 */
export const scrollInsets = IOS ? ({ contentInsetAdjustmentBehavior: "automatic" } as const) : {}

/** Top padding of a tab screen whose ScrollView starts at the top edge (iOS adds the safe area itself). */
export function tabTopPadding(insetTop: number, extra: number) {
  return (IOS ? 0 : insetTop) + extra
}
