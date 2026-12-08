import { useRouter } from "expo-router"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ExerciseBrowser } from "@/components/ExerciseBrowser"
import { LazyTab } from "@/components/LazyTab"
import { Row, T, TextAction } from "@/components/ui"
import { useT } from "@/i18n"
import { colors, spacing } from "@/theme"

function LibraryContent() {
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const t = useT()

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing.lg }}>
      <ExerciseBrowser
        onPress={(ex) => {
          router.push(`/exercise/${encodeURIComponent(ex.id)}`)
        }}
        header={
          <Row
            style={{
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: spacing.lg,
            }}
          >
            <T v="display">{t.library.title}</T>
            <View style={{ paddingBottom: 8 }}>
              <TextAction
                label={t.library.create}
                onPress={() => {
                  router.push("/custom-exercise")
                }}
              />
            </View>
          </Row>
        }
      />
    </View>
  )
}

/** Mounted on first visit, or in the background shortly after launch (see LazyTab). */
export default function Library() {
  return (
    <LazyTab idleDelayMs={600}>
      <LibraryContent />
    </LazyTab>
  )
}
