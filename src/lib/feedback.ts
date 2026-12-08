import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio"
import * as Haptics from "expo-haptics"
import doneSound from "../../assets/sounds/done.wav"
import tickSound from "../../assets/sounds/tick.wav"
import { useStore } from "./store"

let tick: AudioPlayer | null = null
let done: AudioPlayer | null = null

export async function initAudio() {
  try {
    await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" })
    tick = createAudioPlayer(tickSound)
    done = createAudioPlayer(doneSound)
  } catch {
    // audio is a nice-to-have
  }
}

function play(p: AudioPlayer | null) {
  if (!p || !useStore.getState().settings.sound) {
    return
  }

  try {
    // Not awaited (as before): the replay must start right away.
    void p.seekTo(0)
    p.play()
  } catch {
    // ignore
  }
}

export function countdownTick() {
  const s = useStore.getState().settings

  if (!s.countdownBeeps) {
    return
  }

  play(tick)

  if (s.vibrate) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
  }
}

export function timerDone() {
  play(done)

  if (useStore.getState().settings.vibrate) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
  }
}

export function tap() {
  if (useStore.getState().settings.vibrate) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
  }
}
