import { Image } from "expo-image"
import { useRef, useState } from "react"
import { View } from "react-native"
import { Button, ProgressBar, Section, T } from "@/components/ui"
import { useT } from "@/i18n"
import { LIBRARY, frameUrls } from "@/lib/exercises"
import { spacing } from "@/theme"

/** Downloads every exercise animation of the library to the disk cache, with progress. */
export function OfflineDownload() {
  const t = useT()
  const [download, setDownload] = useState<{ done: number; total: number } | null>(null)
  const [complete, setComplete] = useState<boolean | null>(null)
  const downloading = useRef(false)
  const downloadAll = async () => {
    if (downloading.current) {
      return
    }

    downloading.current = true
    setComplete(null)
    let ok = true
    const urls = LIBRARY.flatMap((e) => frameUrls(e))
    const chunk = 40

    setDownload({ done: 0, total: urls.length })

    for (let i = 0; i < urls.length; i += chunk) {
      // oxlint-disable-next-line no-await-in-loop -- chunks go one after another on purpose: progress per chunk, and no flood of parallel requests
      const fetched = await Image.prefetch(urls.slice(i, i + chunk), "disk").catch(() => false)

      ok &&= fetched
      setDownload({ done: Math.min(urls.length, i + chunk), total: urls.length })
    }

    downloading.current = false
    setDownload(null)
    setComplete(ok)
  }

  return (
    <Section title={t.settings.offline.title}>
      <T v="small" style={{ paddingTop: 4 }}>
        {t.settings.offline.text}
      </T>
      {download ? (
        <View style={{ marginTop: spacing.md, gap: 6 }}>
          <ProgressBar value={download.done / download.total} />
          <T v="small">{t.settings.offline.progress(download.done, download.total)}</T>
        </View>
      ) : (
        <>
          {complete !== null && (
            <T v="small" style={{ marginTop: spacing.md }}>
              {complete ? t.settings.offline.downloaded : t.settings.offline.incomplete}
            </T>
          )}
          <Button
            small
            title={t.settings.offline.downloadAll}
            icon="cloud-download-outline"
            variant="secondary"
            onPress={() => {
              void downloadAll()
            }}
            style={{ marginTop: spacing.md, alignSelf: "flex-start" }}
          />
        </>
      )}
    </Section>
  )
}
