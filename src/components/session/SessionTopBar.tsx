import { useRouter } from "expo-router"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { Glass } from "@/components/native/Glass"
import { IconButton, Row, T } from "@/components/ui"
import { useT } from "@/i18n"
import { mmss } from "@/lib/format"
import { finishSession } from "@/lib/sessionFlow"
import { colors, fonts } from "@/theme"

/** Collapse, workout name + elapsed time, options, "Finish". */
export function SessionTopBar({
  workoutName,
  elapsedMs,
  glass,
  onMenu,
}: {
  workoutName: string
  elapsedMs: number
  glass: boolean
  onMenu: () => void
}) {
  const t = useT()
  const router = useRouter()

  return (
    <Row style={styles.topBar}>
      <IconButton
        icon="chevron-down"
        label={t.session.minimize}
        size={24}
        color={glass ? colors.text : colors.muted}
        glass
        onPress={() => {
          router.back()
        }}
      />
      <View style={{ flex: 1, alignItems: "center" }}>
        <T v="label" numberOfLines={1}>
          {workoutName}
        </T>
        <Text style={styles.elapsed}>{mmss(elapsedMs / 1000)}</Text>
      </View>
      <IconButton
        icon="ellipsis-horizontal"
        label={t.session.options}
        color={glass ? colors.text : colors.muted}
        glass
        onPress={onMenu}
      />
      {glass ? (
        <Glass interactive style={styles.finishGlass}>
          <Pressable
            onPress={() => {
              finishSession(router, { fromSession: true })
            }}
            hitSlop={8}
            style={styles.finishGlassInner}
          >
            <Text style={styles.finishText}>{t.session.finish}</Text>
          </Pressable>
        </Glass>
      ) : (
        <Pressable
          onPress={() => {
            finishSession(router, { fromSession: true })
          }}
          hitSlop={8}
          style={({ pressed }) => [styles.finish, pressed && { opacity: 0.5 }]}
        >
          <Text style={styles.finishText}>{t.session.finish}</Text>
        </Pressable>
      )}
    </Row>
  )
}

const styles = StyleSheet.create({
  topBar: { paddingHorizontal: 12, paddingVertical: 8, gap: 2 },
  elapsed: { color: colors.text, fontFamily: fonts.mono, fontSize: 16, marginTop: 1 },
  finish: { paddingHorizontal: 12, paddingVertical: 8 },
  finishText: { color: colors.accent, fontWeight: "700", fontSize: 15 },
  finishGlass: { borderRadius: 20, marginLeft: 4 },
  finishGlassInner: { paddingHorizontal: 14, height: 40, justifyContent: "center" },
})
