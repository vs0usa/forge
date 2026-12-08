import { StyleSheet, Text, View } from "react-native"
import type { Settings } from "@/lib/types"
import { Row, T } from "@/components/ui"
import { useLocale, useT } from "@/i18n"
import { WEEK_ORDER, formatNumber } from "@/lib/format"
import { colors, fonts, spacing } from "@/theme"

/** One heatmap column (a week, Monday to Sunday), keyed by its Monday. */
export type HeatColumn = {
  key: string
  days: Array<{ key: string; color?: string; future: boolean }>
}

export type HistorySummary = {
  thisWeek: number
  monthCount: number
  monthVolume: number
  streak: number
  grid: HeatColumn[]
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <T v="small">{label}</T>
    </View>
  )
}

/** Stats, the training heatmap and the "Sessions" title above the session list. */
export function HistoryHeader({
  data,
  weeks,
  unit,
}: {
  data: HistorySummary
  weeks: number
  unit: Settings["unit"]
}) {
  const t = useT()
  const locale = useLocale()

  return (
    <View>
      <T v="display">{t.history.title}</T>
      <Row style={{ marginTop: spacing.xl }}>
        <Stat value={String(data.streak)} label={t.history.streak(data.streak)} />
        <Stat value={String(data.thisWeek)} label={t.history.thisWeek} />
      </Row>
      <Row>
        <Stat value={String(data.monthCount)} label={t.history.monthSessions} />
        <Stat
          value={formatNumber(data.monthVolume, locale)}
          label={t.history.monthVolume(t.common[unit])}
        />
      </Row>

      <T v="label" style={{ marginTop: spacing.xxl, marginBottom: spacing.md }}>
        {t.history.lastWeeks(weeks)}
      </T>
      <Row style={{ alignItems: "flex-start" }}>
        <View style={{ gap: 4, marginRight: 8 }}>
          {WEEK_ORDER.map((d) => (
            <Text key={d} style={styles.heatLetter}>
              {t.dates.dayLetter[d]}
            </Text>
          ))}
        </View>
        <Row style={{ flex: 1, justifyContent: "space-between" }}>
          {data.grid.map((col) => (
            <View key={col.key} style={{ gap: 4 }}>
              {col.days.map((c) => (
                <View
                  key={c.key}
                  style={[
                    styles.cell,
                    c.color !== undefined && c.color !== ""
                      ? { backgroundColor: colors.accent }
                      : null,
                    c.future && { opacity: 0.3 },
                  ]}
                />
              ))}
            </View>
          ))}
        </Row>
      </Row>
      <T v="label" style={{ marginTop: spacing.xxl }}>
        {t.history.sessions}
      </T>
    </View>
  )
}

const styles = StyleSheet.create({
  stat: {
    flex: 1,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  statValue: { color: colors.text, fontFamily: fonts.mono, fontSize: 26 },
  heatLetter: { color: colors.faint, fontSize: 10, height: 14, lineHeight: 14 },
  cell: { width: 14, height: 14, borderRadius: 3, backgroundColor: "#141518" },
})
