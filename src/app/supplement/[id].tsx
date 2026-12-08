import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { Alert, StyleSheet, View } from "react-native"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import type { Supplement } from "@/lib/types"
import { KeyboardScreen } from "@/components/KeyboardScreen"
import {
  ColorSection,
  PresetChips,
  DaysSection,
  TimesSection,
} from "@/components/supplement/SupplementFields"
import { Button, Input, T, ToggleRow } from "@/components/ui"
import { useT } from "@/i18n"
import { uid } from "@/lib/format"
import { scrollInsets } from "@/lib/layout"
import { ensurePermission } from "@/lib/notifications"
import { useStore } from "@/lib/store"
import { colors, spacing, workoutColors } from "@/theme"

function SupplementEditorContent() {
  const t = useT()
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const existing = useStore((s) => s.supplements.find((x) => x.id === id))
  const upsert = useStore((s) => s.upsertSupplement)
  const remove = useStore((s) => s.deleteSupplement)
  const isNew = !existing
  const [draft, setDraft] = useState<Supplement>(
    () =>
      existing ?? {
        id: uid(),
        name: "",
        dose: "",
        times: ["09:00"],
        days: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        color: workoutColors[useStore.getState().supplements.length % workoutColors.length],
      },
  )
  const patch = (p: Partial<Supplement>) => {
    setDraft((d) => ({ ...d, ...p }))
  }
  const save = async () => {
    const name = draft.name.trim()

    if (!name) {
      Alert.alert(t.supplement.nameRequired)

      return
    }

    if (draft.enabled && draft.days.length === 0) {
      Alert.alert(t.supplement.daysRequiredTitle, t.supplement.daysRequiredText)

      return
    }

    // a sorted copy (Hermes has no Array#toSorted)
    const times = [...new Set(draft.times)]

    times.sort()

    upsert({ ...draft, name, dose: draft.dose.trim(), times })

    if (draft.enabled) {
      await ensurePermission()
    }

    router.back()
  }

  return (
    <>
      <Stack.Screen options={{ title: isNew ? t.supplement.newTitle : "" }} />
      <KeyboardAwareScrollView
        {...scrollInsets}
        bottomOffset={30}
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
      >
        {isNew && <PresetChips name={draft.name} patch={patch} />}
        <Input
          value={draft.name}
          onChangeText={(name) => {
            patch({ name })
          }}
          placeholder={t.supplement.namePlaceholder}
          maxLength={30}
          style={styles.title}
        />
        <Input
          value={draft.dose}
          onChangeText={(dose) => {
            patch({ dose })
          }}
          placeholder={t.supplement.dosePlaceholder}
          maxLength={30}
          style={{ marginTop: spacing.sm }}
        />

        <TimesSection times={draft.times} patch={patch} />

        <DaysSection days={draft.days} patch={patch} />

        <ColorSection color={draft.color} patch={patch} />

        <View style={{ marginTop: spacing.xl }}>
          <ToggleRow
            title={t.supplement.enabled}
            value={draft.enabled}
            onChange={(enabled) => {
              patch({ enabled })
            }}
          />
        </View>
        <T v="small" style={{ marginTop: spacing.sm }}>
          {t.supplement.takenHint}
        </T>

        <Button
          title={t.common.save}
          onPress={() => {
            void save()
          }}
          style={{ marginTop: spacing.xxl }}
        />
        {!isNew && (
          <Button
            title={t.common.delete}
            variant="danger"
            style={{ marginTop: spacing.sm }}
            onPress={() => {
              Alert.alert(t.supplement.deleteTitle, undefined, [
                { text: t.common.cancel, style: "cancel" },
                {
                  text: t.common.delete,
                  style: "destructive",
                  onPress: () => {
                    remove(draft.id)
                    router.back()
                  },
                },
              ])
            }}
          />
        )}
      </KeyboardAwareScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "800", backgroundColor: "transparent", paddingHorizontal: 0 },
})

export default function SupplementEditor() {
  return (
    <KeyboardScreen>
      <SupplementEditorContent />
    </KeyboardScreen>
  )
}
