import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { Alert, ScrollView, View } from "react-native"
import { ActionSheet } from "@/components/ActionSheet"
import {
  ExerciseHero,
  InstructionsSection,
  MusclesSection,
  PerfSection,
  Tag,
} from "@/components/exercise/ExerciseSections"
import { Button, IconButton, Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { exerciseLabel, label } from "@/lib/exercises"
import { tap } from "@/lib/feedback"
import { IOS, scrollInsets } from "@/lib/layout"
import { exerciseHistory, useExercise, useStore } from "@/lib/store"
import { colors, spacing } from "@/theme"

/** Custom exercises only: removes it from the library (sessions keep their name snapshot). */
function DeleteCustomButton({ exerciseId }: { exerciseId: string }) {
  const router = useRouter()
  const t = useT()
  const deleteCustom = useStore((s) => s.deleteCustomExercise)

  return (
    <Button
      title={t.exercise.deleteCustom}
      variant="danger"
      icon="trash"
      style={{ marginTop: spacing.sm }}
      onPress={() => {
        Alert.alert(t.exercise.deleteTitle, t.exercise.deleteMessage, [
          { text: t.common.cancel, style: "cancel" },
          {
            text: t.common.delete,
            style: "destructive",
            onPress: () => {
              deleteCustom(exerciseId)
              router.back()
            },
          },
        ])
      }}
    />
  )
}

const notFoundStyle = {
  flex: 1,
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: colors.bg,
} as const

export default function ExerciseDetail() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>()
  const id = decodeURIComponent(rawId)
  const t = useT()
  const locale = useLocale()
  const ex = useExercise(id)
  const favorites = useStore((s) => s.favorites)
  const toggleFavorite = useStore((s) => s.toggleFavorite)
  const workouts = useStore((s) => s.workouts)
  const sessions = useStore((s) => s.sessions)
  const addToWorkout = useStore((s) => s.addExercisesToWorkout)
  const unit = useStore((s) => s.settings.unit)
  const [sheet, setSheet] = useState(false)
  const [playing, setPlaying] = useState(true)

  if (!ex) {
    return (
      <View style={notFoundStyle}>
        <T v="muted">{t.exercise.notFound}</T>
      </View>
    )
  }

  const fav = favorites.includes(ex.id)
  const hist = exerciseHistory(sessions, ex.id)
  const hasPerf = Boolean(hist.last) || hist.bestWeight > 0

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
          // iOS uses the native toolbar below (Liquid Glass button)
          headerRight: IOS
            ? undefined
            : // oxlint-disable-next-line react/no-unstable-nested-components -- headerRight is a render callback React Navigation calls as a function, not a component type: nothing remounts
              () => (
                <IconButton
                  icon={fav ? "star" : "star-outline"}
                  label={fav ? t.exercise.removeFavorite : t.exercise.addFavorite}
                  color={fav ? colors.warning : colors.text}
                  onPress={() => {
                    tap()
                    toggleFavorite(ex.id)
                  }}
                />
              ),
        }}
      />
      {IOS ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon={fav ? "star.fill" : "star"}
            tintColor={fav ? colors.warning : colors.text}
            accessibilityLabel={fav ? t.exercise.removeFavorite : t.exercise.addFavorite}
            onPress={() => {
              tap()
              toggleFavorite(ex.id)
            }}
          />
        </Stack.Toolbar>
      ) : null}
      <ScrollView
        {...scrollInsets}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 60 }}
      >
        <ExerciseHero
          ex={ex}
          playing={playing}
          onTogglePlaying={() => {
            setPlaying((p) => !p)
          }}
        />
        <T v="h1" style={{ marginTop: spacing.xl }}>
          {exerciseLabel(ex, locale)}
        </T>
        <Row style={{ gap: 6, flexWrap: "wrap", marginTop: spacing.sm }}>
          <Tag text={t.catalog.levels[ex.level]} />
          <Tag text={label(t.catalog.equipment, ex.equipment)} />
          <Tag text={label(t.catalog.categories, ex.category)} />
        </Row>

        <MusclesSection ex={ex} />

        {hasPerf && <PerfSection hist={hist} unit={unit} />}

        {ex.instructions.length > 0 && <InstructionsSection instructions={ex.instructions} />}

        <Button
          title={t.exercise.addToWorkout}
          icon="add"
          onPress={() => {
            setSheet(true)
          }}
          style={{ marginTop: spacing.xxl }}
          disabled={workouts.length === 0}
        />
        {ex.custom === true && <DeleteCustomButton exerciseId={ex.id} />}
      </ScrollView>
      <ActionSheet
        visible={sheet}
        title={t.exercise.addTo}
        onClose={() => {
          setSheet(false)
        }}
        options={workouts.map((w) => ({
          id: w.id,
          label: w.name || t.exercise.untitledWorkout,
          icon: "ellipse" as const,
          color: w.color,
          onPress: () => {
            addToWorkout(w.id, [ex.id])
            tap()
            Alert.alert(
              t.exercise.addedTitle,
              t.exercise.addedMessage(exerciseLabel(ex, locale), w.name),
            )
          },
        }))}
      />
    </>
  )
}
