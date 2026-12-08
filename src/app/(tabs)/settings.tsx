import Constants from "expo-constants"
import * as Notifications from "expo-notifications"
import { useFocusEffect } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { AppState, Linking, ScrollView } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { LazyTab } from "@/components/LazyTab"
import { DataSettings } from "@/components/settings/DataSettings"
import { LanguageSettings } from "@/components/settings/LanguageSettings"
import { OfflineDownload } from "@/components/settings/OfflineDownload"
import { PermissionWarning } from "@/components/settings/PermissionWarning"
import { SupplementReminders } from "@/components/settings/SupplementReminders"
import { TrainingSettings, WorkoutReminderSettings } from "@/components/settings/TrainingSettings"
import { T } from "@/components/ui"
import { useT } from "@/i18n"
import { scrollInsets, tabTopPadding } from "@/lib/layout"
import { ensurePermission, syncReminders } from "@/lib/notifications"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"

function SettingsScreenContent() {
  const t = useT()
  const insets = useSafeAreaInsets()
  const [perm, setPerm] = useState<boolean | null>(null)
  const refreshPerm = useCallback(() => {
    const read = async () => {
      const p = await Notifications.getPermissionsAsync()

      setPerm(p.granted)
    }

    void read()
  }, [])

  useFocusEffect(refreshPerm)
  useEffect(() => {
    // coming back from the system settings
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        refreshPerm()
      }
    })

    return () => {
      sub.remove()
    }
  }, [refreshPerm])

  const askPermission = async () => {
    const ok = await ensurePermission()

    setPerm(ok)

    if (ok) {
      await syncReminders(useStore.getState(), true)
    } else {
      void Linking.openSettings()
    }
  }

  return (
    <ScrollView
      {...scrollInsets}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingHorizontal: 22,
        paddingTop: tabTopPadding(insets.top, spacing.lg),
        paddingBottom: 48,
      }}
    >
      <T v="display">{t.settings.title}</T>

      {perm === false && (
        <PermissionWarning
          onActivate={() => {
            void askPermission()
          }}
        />
      )}

      <LanguageSettings />
      <SupplementReminders />
      <WorkoutReminderSettings />
      <TrainingSettings />
      <OfflineDownload />
      <DataSettings />

      <T v="small" style={{ textAlign: "center", marginTop: spacing.xxl, color: colors.faint }}>
        {t.settings.footer(Constants.expoConfig?.version ?? "")}
      </T>
    </ScrollView>
  )
}

/** Mounted on first visit, or in the background shortly after launch (see LazyTab). */
export default function SettingsScreen() {
  return (
    <LazyTab idleDelayMs={1200}>
      <SettingsScreenContent />
    </LazyTab>
  )
}
