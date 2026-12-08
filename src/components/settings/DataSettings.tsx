import { Alert, Linking, View } from "react-native"
import { LinkRow, Section } from "@/components/ui"
import { getT, useT } from "@/i18n"
import { ensurePermission, sendTestNotification } from "@/lib/notifications"
import { useStore } from "@/lib/store"
import { colors } from "@/theme"

async function testNotification() {
  const ok = await ensurePermission()

  if (ok) {
    await sendTestNotification()
    const t = getT()

    Alert.alert(t.settings.data.testSentTitle, t.settings.data.testSentText)
  } else {
    void Linking.openSettings()
  }
}

/** Test notification, clear the history, factory reset. */
export function DataSettings() {
  const t = useT()

  return (
    <Section title={t.settings.data.title}>
      <LinkRow
        title={t.settings.data.testNotification}
        icon="notifications-outline"
        onPress={() => {
          void testNotification()
        }}
      />
      <LinkRow
        title={t.settings.data.clearHistory}
        icon="time-outline"
        onPress={() => {
          Alert.alert(t.settings.data.clearHistoryTitle, t.settings.data.clearHistoryText, [
            { text: t.common.cancel, style: "cancel" },
            {
              text: t.settings.data.clear,
              style: "destructive",
              onPress: () => {
                useStore.setState({ sessions: [] })
              },
            },
          ])
        }}
      />
      <LinkRow
        title={t.settings.data.resetAll}
        icon="refresh"
        color={colors.danger}
        right={<View />}
        onPress={() => {
          Alert.alert(t.settings.data.resetAllTitle, t.settings.data.resetAllText, [
            { text: t.common.cancel, style: "cancel" },
            {
              text: t.settings.data.reset,
              style: "destructive",
              onPress: () => {
                // back to the onboarding (the root layout guards on `onboarded`)
                useStore.getState().resetAll()
              },
            },
          ])
        }}
      />
    </Section>
  )
}
