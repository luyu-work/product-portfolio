import type { Controller } from './controller'

export function createSwipe({ state, settings, surface, close }: Controller) {
  let samples: { time: number; y: number }[] = []

  return {
    begin() {
      samples = [{ time: performance.now(), y: 0 }]
    },
    move(y: number) {
      state.drag = y
      samples.push({ time: performance.now(), y })
      surface.paint()
    },
    release() {
      const now = performance.now()
      const first = samples.find((sample) => now - sample.time < settings.velocityWindow) ?? samples[samples.length - 1]
      const velocity = first ? (state.drag - first.y) / Math.max(now - first.time, 1) : 0
      if (Math.abs(state.drag) > settings.swipe || Math.abs(velocity) > settings.velocity) close()
      else surface.settle(() => (state.drag = 0))
    },
  }
}
