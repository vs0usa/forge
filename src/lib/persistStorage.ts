import type { PersistStorage, StorageValue } from "zustand/middleware"
import Storage from "expo-sqlite/kv-store"
import { AppState } from "react-native"

const WRITE_DELAY_MS = 300

/**
 * zustand `persist` storage backed by expo-sqlite's kv-store.
 * - Reads synchronously: the store is hydrated while it is created, so the first render already has
 *   the user's data (no empty render + extra frame behind the splash screen).
 * - Coalesces writes: one JSON.stringify + SQLite write per burst of changes instead of one per `set`
 *   (steppers, timers…), flushed immediately when the app leaves the foreground.
 */
export function createKvStorage<S>(): PersistStorage<S> {
  let pending: { name: string; value: StorageValue<S> } | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  const flush = () => {
    clearTimeout(timer)
    timer = undefined

    if (pending === undefined) {
      return
    }

    const { name, value } = pending

    pending = undefined
    Storage.setItem(name, JSON.stringify(value)).catch((error: unknown) => {
      // oxlint-disable-next-line no-console -- a failed save must be visible in device logs
      console.warn("[forge] could not save data", error)
    })
  }

  AppState.addEventListener("change", (status) => {
    if (status !== "active") {
      flush()
    }
  })

  return {
    getItem: (name) => {
      const raw = Storage.getItemSync(name)

      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- written by setItem below with the same shape
      return raw === null ? null : (JSON.parse(raw) as StorageValue<S>)
    },
    setItem: (name, value) => {
      pending = { name, value }
      timer ??= setTimeout(flush, WRITE_DELAY_MS)
    },
    removeItem: (name) => {
      pending = undefined
      clearTimeout(timer)
      timer = undefined
      Storage.removeItemSync(name)
    },
  }
}
