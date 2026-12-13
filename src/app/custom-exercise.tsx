import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { Alert } from "react-native"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { KeyboardScreen } from "@/components/KeyboardScreen"
import { Button, Chip, Input, Row, Section, T } from "@/components/ui"
import { useT } from "@/i18n"
import { scrollInsets } from "@/lib/layout"
import { useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"

/** A titled wrap of chips, one per `[key, label]` entry. */
function ChipSection({
  title,
  entries,
  isActive,
  onPress,
}: {
  title: string
  entries: Array<[string, string]>
  isActive: (key: string) => boolean
  onPress: (key: string) => void
}) {
  return (
    <Section title={title}>
      <Row style={{ flexWrap: "wrap", gap: 6 }}>
        {entries.map(([k, v]) => (
          <Chip
            key={k}
            label={v}
            active={isActive(k)}
            onPress={() => {
              onPress(k)
            }}
          />
        ))}
      </Row>
    </Section>
  )
}

function CustomExerciseContent() {
  const { target, selected } = useLocalSearchParams<{ target?: string; selected?: string }>()
  const router = useRouter()
  const t = useT()
  const add = useStore((s) => s.addCustomExercise)
  const addToWorkout = useStore((s) => s.addExercisesToWorkout)
  const addToSession = useStore((s) => s.addExercisesToSession)
  const [name, setName] = useState("")
  const [primary, setPrimary] = useState<string[]>([])
  const [equipment, setEquipment] = useState("body only")
  const [category, setCategory] = useState("strength")
  const [instructions, setInstructions] = useState("")
  const hasTarget = target !== undefined && target !== ""
  const save = () => {
    if (!name.trim()) {
      Alert.alert(t.customExercise.nameRequired)

      return
    }

    const id = add({
      name: name.trim(),
      level: "beginner",
      equipment,
      category,
      primary,
      secondary: [],
      instructions: instructions
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    })
    const picked = [...(selected ?? "").split(",").filter(Boolean), id]

    if (target === "session") {
      addToSession(picked)
      router.dismiss(2)
    } else if (hasTarget) {
      addToWorkout(target, picked)
      router.dismiss(2)
    } else {
      router.back()
    }
  }

  return (
    <KeyboardAwareScrollView
      {...scrollInsets}
      bottomOffset={30}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 60 }}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: t.customExercise.title }} />
      <Input
        value={name}
        onChangeText={setName}
        placeholder={t.customExercise.namePlaceholder}
        autoFocus
        maxLength={60}
        style={{
          fontSize: 22,
          fontWeight: "800",
          backgroundColor: "transparent",
          paddingHorizontal: 0,
        }}
      />
      <ChipSection
        title={t.customExercise.targetMuscles}
        entries={Object.entries(t.catalog.muscles)}
        isActive={(k) => primary.includes(k)}
        onPress={(k) => {
          setPrimary((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))
        }}
      />
      <ChipSection
        title={t.customExercise.equipment}
        entries={Object.entries(t.catalog.equipment).filter(([k]) => k !== "none")}
        isActive={(k) => equipment === k}
        onPress={setEquipment}
      />
      <ChipSection
        title={t.customExercise.type}
        entries={Object.entries(t.catalog.categories)}
        isActive={(k) => category === k}
        onPress={setCategory}
      />
      <Section title={t.customExercise.instructions}>
        <Input
          value={instructions}
          onChangeText={setInstructions}
          multiline
          placeholder={t.customExercise.optional}
          style={{ minHeight: 100, textAlignVertical: "top" }}
        />
      </Section>
      <T v="small" style={{ marginTop: spacing.sm }}>
        {t.customExercise.noAnimation}
      </T>
      <Button
        title={hasTarget ? t.customExercise.createAndAdd : t.customExercise.create}
        onPress={save}
        style={{ marginTop: spacing.xxl }}
      />
    </KeyboardAwareScrollView>
  )
}

export default function CustomExercise() {
  return (
    <KeyboardScreen>
      <CustomExerciseContent />
    </KeyboardScreen>
  )
}
