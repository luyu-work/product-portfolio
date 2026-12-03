export const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export function whenIdle(task: () => void, { timeout, fallback = 1 }: { timeout?: number; fallback?: number } = {}) {
  const request = window.requestIdleCallback as typeof window.requestIdleCallback | undefined
  if (request) {
    const id = request(task, { timeout })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(task, fallback)
  return () => window.clearTimeout(id)
}

export function afterFrames(count: number, callback: () => void) {
  if (count === 0) return callback()
  requestAnimationFrame(() => afterFrames(count - 1, callback))
}
