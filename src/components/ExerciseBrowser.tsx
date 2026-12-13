import Ionicons from "@expo/vector-icons/Ionicons"
import { memo, useMemo, useState, type ReactNode } from "react"
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"
import type { Exercise } from "@/lib/types"
import { ExerciseAnimation } from "@/components/ExerciseAnimation"
import { Chip, Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { exerciseLabel, label, libraryFor, searchExercises } from "@/lib/exercises"
import { scrollInsets } from "@/lib/layout"
import { useStore } from "@/lib/store"
import { colors, fonts, radius, spacing } from "@/theme"

const MUSCLE_KEYS = [
  "chest",
  "shoulders",
  "triceps",
  "biceps",
  "lats",
  "middle back",
  "quadriceps",
  "hamstrings",
  "glutes",
  "calves",
  "abdominals",
  "lower back",
  "traps",
  "forearms",
  "adductors",
  "abductors",
  "neck",
]
const EQUIPMENT_KEYS = [
  "body only",
  "dumbbell",
  "barbell",
  "machine",
  "cable",
  "kettlebells",
  "bands",
  "e-z curl bar",
  "medicine ball",
  "exercise ball",
  "foam roll",
  "other",
]

export function ExerciseBrowser({
  selected,
  onPress,
  header,
  bottomPadding = 40,
}: {
  selected?: string[]
  onPress: (ex: Exercise) => void
  header?: ReactNode
  bottomPadding?: number
}) {
  const t = useT()
  const locale = useLocale()
  const custom = useStore((s) => s.customExercises)
  const favorites = useStore((s) => s.favorites)
  const [q, setQ] = useState("")
  const [muscle, setMuscle] = useState<string | null>(null)
  const [equipment, setEquipment] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [favOnly, setFavOnly] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const data = useMemo(() => {
    const all = [...custom, ...libraryFor(locale)]
    const base = favOnly ? all.filter((e) => favorites.includes(e.id)) : all

    return searchExercises(base, q, { muscle, equipment, category, locale })
  }, [custom, locale, favorites, favOnly, q, muscle, equipment, category])
  const activeFilters = [equipment, category].filter(Boolean).length
  const resetAll = () => {
    setQ("")
    setMuscle(null)
    setEquipment(null)
    setCategory(null)
    setFavOnly(false)
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 22 }}>
        {header}
        <SearchBar
          q={q}
          onChangeQ={setQ}
          showFilters={showFilters}
          onToggleFilters={() => {
            setShowFilters((v) => !v)
          }}
          activeFilters={activeFilters}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={{ flexGrow: 0, flexShrink: 0 }}
        keyboardShouldPersistTaps="handled"
      >
        <Chip
          label={t.library.favorites}
          active={favOnly}
          onPress={() => {
            setFavOnly((v) => !v)
          }}
          color={colors.warning}
        />
        {MUSCLE_KEYS.map((m) => (
          <Chip
            key={m}
            label={label(t.catalog.muscles, m)}
            active={muscle === m}
            onPress={() => {
              setMuscle(muscle === m ? null : m)
            }}
          />
        ))}
      </ScrollView>

      {showFilters && (
        <FilterPanel
          equipment={equipment}
          onEquipment={setEquipment}
          category={category}
          onCategory={setCategory}
        />
      )}

      <FlatList
        {...scrollInsets}
        data={data}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => (
          <ExerciseRow
            exercise={item}
            selected={selected?.includes(item.id) ?? false}
            selectable={Boolean(selected)}
            favorite={favorites.includes(item.id)}
            onPress={onPress}
          />
        )}
        ListHeaderComponent={<Text style={styles.count}>{t.library.count(data.length)}</Text>}
        ListEmptyComponent={
          <View style={{ alignItems: "center", paddingTop: spacing.xxl, gap: spacing.md }}>
            <T v="muted">{t.library.noMatch}</T>
            <Chip label={t.library.clearAll} onPress={resetAll} />
          </View>
        }
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: bottomPadding }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={12}
        windowSize={7}
        removeClippedSubviews
      />
    </View>
  )
}

function SearchBar({
  q,
  onChangeQ,
  showFilters,
  onToggleFilters,
  activeFilters,
}: {
  q: string
  onChangeQ: (q: string) => void
  showFilters: boolean
  onToggleFilters: () => void
  activeFilters: number
}) {
  const t = useT()

  return (
    <Row style={{ gap: spacing.sm }}>
      <Row style={styles.search}>
        <Ionicons name="search" size={17} color={colors.faint} />
        <TextInput
          value={q}
          onChangeText={onChangeQ}
          placeholder={t.library.searchPlaceholder}
          placeholderTextColor={colors.faint}
          cursorColor={colors.accent}
          returnKeyType="search"
          autoCorrect={false}
          style={styles.searchInput}
        />
        {q ? (
          <Ionicons
            name="close-circle"
            size={17}
            color={colors.faint}
            onPress={() => {
              onChangeQ("")
            }}
            accessibilityLabel={t.library.clearSearch}
          />
        ) : null}
      </Row>
      <Pressable
        onPress={onToggleFilters}
        accessibilityLabel={t.library.filters}
        style={[
          styles.filterBtn,
          (showFilters || activeFilters > 0) && { borderColor: colors.text },
        ]}
      >
        <Ionicons
          name="options-outline"
          size={19}
          color={activeFilters || showFilters ? colors.text : colors.muted}
        />
        {activeFilters > 0 && <View style={styles.badge} />}
      </Pressable>
    </Row>
  )
}

/** Equipment and category filters (muscles are the horizontal chips above the list). */
function FilterPanel({
  equipment,
  onEquipment,
  category,
  onCategory,
}: {
  equipment: string | null
  onEquipment: (e: string | null) => void
  category: string | null
  onCategory: (c: string | null) => void
}) {
  const t = useT()

  return (
    <View style={{ paddingHorizontal: 22, gap: spacing.sm, paddingBottom: spacing.md }}>
      <T v="label">{t.library.equipment}</T>
      <View style={styles.wrap}>
        {EQUIPMENT_KEYS.map((e) => (
          <Chip
            key={e}
            label={label(t.catalog.equipment, e)}
            active={equipment === e}
            onPress={() => {
              onEquipment(equipment === e ? null : e)
            }}
          />
        ))}
      </View>
      <T v="label" style={{ marginTop: 4 }}>
        {t.library.type}
      </T>
      <View style={styles.wrap}>
        {Object.entries(t.catalog.categories).map(([c, l]) => (
          <Chip
            key={c}
            label={l}
            active={category === c}
            onPress={() => {
              onCategory(category === c ? null : c)
            }}
          />
        ))}
      </View>
    </View>
  )
}

const ExerciseRow = memo(function ExerciseRow({
  exercise,
  selected,
  selectable,
  favorite,
  onPress,
}: {
  exercise: Exercise
  selected: boolean
  selectable: boolean
  favorite: boolean
  onPress: (ex: Exercise) => void
}) {
  const t = useT()
  const locale = useLocale()

  return (
    <Pressable
      onPress={() => {
        onPress(exercise)
      }}
      accessibilityState={selectable ? { checked: selected } : undefined}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
    >
      <ExerciseAnimation
        exercise={exercise}
        size={52}
        animate={false}
        style={{ borderRadius: radius.sm }}
      />
      <View style={{ flex: 1 }}>
        <T style={{ fontWeight: "600" }} numberOfLines={2}>
          {exerciseLabel(exercise, locale)}
          {favorite ? <T style={{ color: colors.warning }}>{t.library.favoriteMark}</T> : null}
        </T>
        <T v="small" numberOfLines={1}>
          {t.library.exerciseMeta(
            exercise.custom === true,
            exercise.primary.map((m) => label(t.catalog.muscles, m)).join(", ") || t.common.empty,
            label(t.catalog.equipment, exercise.equipment),
          )}
        </T>
      </View>
      {selectable ? (
        <View
          style={[
            styles.check,
            selected && { backgroundColor: colors.accent, borderColor: colors.accent },
          ]}
        >
          {selected && <Ionicons name="checkmark" size={15} color={colors.accentText} />}
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={16} color={colors.faint} />
      )}
    </Pressable>
  )
})
const styles = StyleSheet.create({
  search: {
    flex: 1,
    gap: 8,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, padding: 0 },
  chips: { gap: 8, paddingHorizontal: 22, paddingVertical: spacing.md },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  count: { color: colors.faint, fontSize: 11, fontFamily: fonts.mono, marginBottom: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.faint,
    alignItems: "center",
    justifyContent: "center",
  },
})
