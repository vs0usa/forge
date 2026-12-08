let marked = false
const waiting = new Set<() => void>()

/**
 * Called once by the first screen, on the first frame that shows real content. Logs the cold-start
 * mark read by `scripts/bench-startup.ps1`, then releases the work deferred with `afterFirstContent`.
 */
export function markFirstContent() {
  if (marked) {
    return
  }

  marked = true
  requestAnimationFrame(() => {
    // oxlint-disable-next-line no-console -- startup mark read from logcat by the benchmark script
    console.log(`[perf] first-content now=${Math.round(performance.now())}`)

    for (const run of waiting) {
      run()
    }

    waiting.clear()
  })
}

/**
 * Runs `task` `delayMs` after the first content frame (immediately scheduled if it already happened),
 * so startup only pays for what the first screen needs. Returns a cancel function.
 */
export function afterFirstContent(task: () => void, delayMs = 0) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const start = () => {
    timer = setTimeout(task, delayMs)
  }

  if (marked) {
    start()
  } else {
    waiting.add(start)
  }

  return () => {
    waiting.delete(start)
    clearTimeout(timer)
  }
}
