import { StyleSheet } from "react-native"
import { colors, fonts } from "@/theme"

/** Rows shared by the Today screen sections. */
export const todayStyles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  itemTarget: { color: colors.muted, fontSize: 13, fontFamily: fonts.mono },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
})
