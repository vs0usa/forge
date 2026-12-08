import { Redirect } from "expo-router"
import { NativeTabs } from "expo-router/native-tabs"
import { useT } from "@/i18n"
import { IOS } from "@/lib/layout"
import { useStore } from "@/lib/store"
import { colors } from "@/theme"

/**
 * Native bottom tabs: Material 3 on Android, UITabBar on iOS (Liquid Glass on iOS 26, drawn by the system —
 * backgroundColor only applies to Android / iOS < 26). Icons: Material Symbols / SF Symbols.
 */
export default function TabsLayout() {
  const t = useT()
  const onboarded = useStore((s) => s.onboarded)

  // fresh install, or everything was reset: set up first
  if (!onboarded) {
    return <Redirect href="/onboarding" />
  }

  return (
    <NativeTabs
      minimizeBehavior="onScrollDown"
      backgroundColor={colors.bg}
      iconColor={{ default: colors.faint, selected: colors.text }}
      labelStyle={{
        default: { color: colors.faint, fontSize: IOS ? undefined : 11 },
        selected: { color: colors.text, fontSize: IOS ? undefined : 11 },
      }}
      indicatorColor="#1A1B20"
      rippleColor="#1A1B20"
      tintColor={colors.text}
      labelVisibilityMode="labeled"
    >
      <NativeTabs.Trigger name="index" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Label>{t.tabs.today}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "bolt", selected: "bolt.fill" }} md="bolt" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="workouts" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Label>{t.tabs.workouts}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="library" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Label>{t.tabs.library}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="dumbbell" md="fitness_center" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="history" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Label>{t.tabs.history}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.bar" md="bar_chart" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Label>{t.tabs.settings}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
