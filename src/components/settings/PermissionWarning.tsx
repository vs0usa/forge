import Ionicons from "@expo/vector-icons/Ionicons"
import { StyleSheet, View } from "react-native"
import { Button, Row, T } from "@/components/ui"
import { useT } from "@/i18n"
import { colors, spacing } from "@/theme"

/** Shown when notifications are denied: reminders and screen-off timer alerts need them. */
export function PermissionWarning({ onActivate }: { onActivate: () => void }) {
  const t = useT()

  return (
    <View style={styles.warning}>
      <Row style={{ gap: spacing.sm }}>
        <Ionicons name="notifications-off-outline" size={18} color={colors.warning} />
        <T style={{ flex: 1, fontWeight: "700" }}>{t.settings.permission.title}</T>
      </Row>
      <T v="small" style={{ marginTop: 4 }}>
        {t.settings.permission.text}
      </T>
      <Button
        small
        title={t.settings.permission.enable}
        onPress={onActivate}
        style={{ marginTop: spacing.md, alignSelf: "flex-start" }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  warning: {
    marginTop: spacing.xl,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: `${colors.warning}55`,
  },
})
