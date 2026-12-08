import Ionicons from "@expo/vector-icons/Ionicons"
import { Image } from "expo-image"
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react"
import { View, type StyleProp, type ViewStyle } from "react-native"
import type { Exercise } from "@/lib/types"
import { frameUrls } from "@/lib/exercises"
import { colors, radius } from "@/theme"

/** Shows the next of `count` frames every `interval` ms; returns the stop function. */
function startFrameLoop(
  count: number,
  interval: number,
  setFrame: Dispatch<SetStateAction<number>>,
): () => void {
  const t = setInterval(() => {
    setFrame((f) => (f + 1) % count)
  }, interval)

  return () => {
    clearInterval(t)
  }
}

/**
 * Loops the exercise's start/end frames with a crossfade, GIF-style.
 * Frames are cached on disk after the first load, so it also works offline afterwards.
 */
export function ExerciseAnimation({
  exercise,
  size,
  height,
  style,
  animate = true,
  interval = 900,
}: {
  exercise: Exercise | undefined
  size?: number
  height?: number
  style?: StyleProp<ViewStyle>
  animate?: boolean
  interval?: number
}) {
  const urls = useMemo(() => frameUrls(exercise), [exercise])
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    // thumbnails (animate=false) only need the first frame
    if (animate && urls.length > 1) {
      Image.prefetch(urls, "memory-disk").catch(() => {})
    }
  }, [urls, animate])

  useEffect(
    () =>
      animate && urls.length >= 2 ? startFrameLoop(urls.length, interval, setFrame) : undefined,
    [animate, urls, interval],
  )

  const box: ViewStyle =
    size !== undefined && size !== 0
      ? { width: size, height: size }
      : { width: "100%", height: height ?? 220 }

  if (urls.length === 0) {
    return (
      <View
        style={[
          box,
          {
            borderRadius: radius.md,
            backgroundColor: colors.card,
            alignItems: "center",
            justifyContent: "center",
          },
          style,
        ]}
      >
        <Ionicons
          name="barbell-outline"
          size={Math.min(48, (size ?? 120) * 0.4)}
          color={colors.faint}
        />
      </View>
    )
  }

  return (
    <View
      style={[
        box,
        { borderRadius: radius.md, overflow: "hidden", backgroundColor: colors.card },
        style,
      ]}
    >
      <Image
        source={{ uri: urls[frame % urls.length] }}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={{ duration: 280, effect: "cross-dissolve" }}
        placeholder={{ uri: urls[0] }}
        placeholderContentFit="cover"
      />
    </View>
  )
}
