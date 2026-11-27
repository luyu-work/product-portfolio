export function whenIdle(task: () => void) {
  const request = window.requestIdleCallback as typeof window.requestIdleCallback | undefined
  if (request) {
    const id = request(task)
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(task, 1)
  return () => window.clearTimeout(id)
}
