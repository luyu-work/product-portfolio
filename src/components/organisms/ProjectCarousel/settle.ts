import { FRAME_MS, SNAP } from './config'

export function settleTween(distance: number, duration: number, ratio: number) {
  const { power } = SNAP
  const speed = 1000 / FRAME_MS / ratio
  const rest = Math.min(((speed * duration) / (power * distance)) ** (1 / (power - 1)), 1)
  const braking = (1 - rest) * duration
  const left = distance * rest ** power
  const total = braking + left / speed
  const ease = (progress: number) => {
    const time = progress * total
    if (time < braking) return 1 - (1 - time / duration) ** power
    return 1 - (left - speed * (time - braking)) / distance
  }
  return { duration: total, ease }
}
