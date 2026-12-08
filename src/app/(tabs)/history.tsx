import { useRouter } from "expo-router"
import { useMemo } from "react"
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { HeatColumn, HistorySummary } from "@/components/history/HistoryHeader"
import type { Locale } from "@/i18n/core"
import type { Session } from "@/lib/types"
import { HistoryHeader } from "@/components/history/HistoryHeader"
import { LazyTab } from "@/components/LazyTab"
import { Empty, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import {
  clock,
  dateKey,
  formatNumber,
  humanDuration,
  monthYear,
  shortDate,
  startOfWeek,
} from "@/lib/format"
import { scrollInsets, tabTopPadding } from "@/lib/layout"
import { sessionStats, useStore } from "@/lib/store"
import { useTodayKey } from "@/lib/useToday"
import { colors, fonts, spacing } from "@/theme"

const WEEKS = 16

type Item =
  | { type: "month"; key: string; title: string }
  | { type: "session"; key: string; session: Session; stats: ReturnType<typeof sessionStats> }

/** Consecutive weeks (ending this week or last week) with at least one session. */
function weekStreak(sessions: Session[], monday: Date) {
  const weeksWithSession = new Set(sessions.map((s) => dateKey(startOfWeek(new Date(s.startedAt)))))
  let streak = 0

  for (let w = 0; w < 520; w++) {
    const start = new Date(monday)

    start.setDate(start.getDate() - 7 * w)

    if (weeksWithSession.has(dateKey(start))) {
      streak++
    } else if (w > 0) {
      break
    }
  }

  return streak
}

/** Heatmap columns (weeks), oldest first; rows Mon..Sun. */
function heatmap(sessions: Session[], monday: Date, todayKey: string) {
  const byDay = new Map<string, string>()

  for (const s of sessions) {
    if (!byDay.has(dateKey(s.startedAt))) {
      byDay.set(dateKey(s.startedAt), s.color)
    }
  }

  const grid: HeatColumn[] = []

  for (let w = WEEKS - 1; w >= 0; w--) {
    const col: HeatColumn["days"] = []

    for (let d = 0; d < 7; d++) {
      const day = new Date(monday)

      day.setDate(monday.getDate() - 7 * w + d)
      const key = dateKey(day)

      col.push({ key, color: byDay.get(key), future: key > todayKey })
    }

    grid.push({ key: col[0].key, days: col })
  }

  return grid
}

/** Session rows, newest first, under a title per month. */
function listItems(sessions: Session[], locale: Locale) {
  const items: Item[] = []
  let lastTitle = ""
  // a sorted copy (Hermes has no Array#toSorted)
  const newestFirst = [...sessions]

  newestFirst.sort((a, b) => b.startedAt - a.startedAt)

  for (const s of newestFirst) {
    const title = monthYear(s.startedAt, locale)

    if (title !== lastTitle) {
      items.push({ type: "month", key: `m-${title}`, title })
      lastTitle = title
    }

    items.push({ type: "session", key: s.id, session: s, stats: sessionStats(s) })
  }

  return items
}

function buildHistory(
  sessions: Session[],
  todayKey: string,
  locale: Locale,
): HistorySummary & { items: Item[] } {
  const today = new Date(`${todayKey}T12:00:00`)
  const monday = startOfWeek(today)
  const weekStart = monday.getTime()
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).getTime()
  const thisWeek = sessions.filter((s) => s.startedAt >= weekStart).length
  const thisMonth = sessions.filter((s) => s.startedAt >= monthStart)
  const monthVolume = thisMonth.reduce((a, s) => a + sessionStats(s).volume, 0)

  return {
    thisWeek,
    monthCount: thisMonth.length,
    monthVolume,
    streak: weekStreak(sessions, monday),
    grid: heatmap(sessions, monday, todayKey),
    items: listItems(sessions, locale),
  }
}

function HistoryContent() {
  const t = useT()
  const locale = useLocale()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const sessions = useStore((s) => s.sessions)
  const unit = useStore((s) => s.settings.unit)
  const todayKey = useTodayKey()
  const data = useMemo(() => buildHistory(sessions, todayKey, locale), [sessions, todayKey, locale])

  return (
    <FlatList
      {...scrollInsets}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingHorizontal: 22,
        paddingTop: tabTopPadding(insets.top, spacing.lg),
        paddingBottom: 48,
      }}
      data={data.items}
      keyExtractor={(i) => i.key}
      ListHeaderComponent={<HistoryHeader data={data} weeks={WEEKS} unit={unit} />}
      ListEmptyComponent={
        <Empty icon="stats-chart-outline" title={t.history.emptyTitle} text={t.history.emptyText} />
      }
      renderItem={({ item }) =>
        item.type === "month" ? (
          <T v="small" style={styles.month}>
            {item.title}
          </T>
        ) : (
          <Pressable
            onPress={() => {
              router.push({ pathname: "/summary/[id]", params: { id: item.session.id } })
            }}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <View style={[styles.bar, { backgroundColor: item.session.color }]} />
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: "600" }} numberOfLines={1}>
                {item.session.workoutName}
              </T>
              <T v="small">
                {[
                  shortDate(item.session.startedAt, locale),
                  clock(item.session.startedAt),
                  humanDuration(item.stats.duration, locale),
                ].join(" · ")}
              </T>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.mono}>{t.history.sets(item.stats.sets)}</Text>
              {item.stats.volume > 0 && (
                <Text style={[styles.mono, { color: colors.muted, fontSize: 12 }]}>
                  {formatNumber(item.stats.volume, locale)} {t.common[unit]}
                </Text>
              )}
            </View>
          </Pressable>
        )
      }
    />
  )
}

const styles = StyleSheet.create({
  month: { marginTop: spacing.lg, marginBottom: 2, fontWeight: "700", color: colors.text },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  bar: { width: 3, alignSelf: "stretch", borderRadius: 2 },
  mono: { color: colors.text, fontFamily: fonts.mono, fontSize: 14 },
})

/** Mounted on first visit, or in the background shortly after launch (see LazyTab). */
export default function History() {
  return (
    <LazyTab idleDelayMs={900}>
      <HistoryContent />
    </LazyTab>
  )
}
