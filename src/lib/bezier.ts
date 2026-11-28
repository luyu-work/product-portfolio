const NEWTON_STEPS = 8
const BISECT_STEPS = 20
const EPSILON = 1e-6

const curve = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
const slope = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t

export function parseBezier(value: string) {
  const [x1, y1, x2, y2] = (value.match(/-?[\d.]+/g) ?? []).map(Number)
  if ([x1, y1, x2, y2].some((point) => !Number.isFinite(point))) return (progress: number) => progress

  return (progress: number) => {
    if (progress <= 0 || progress >= 1) return progress
    let t = progress
    for (let step = 0; step < NEWTON_STEPS; step++) {
      const error = curve(x1, x2, t) - progress
      const derivative = slope(x1, x2, t)
      if (Math.abs(error) < EPSILON) return curve(y1, y2, t)
      if (Math.abs(derivative) < EPSILON) break
      t -= error / derivative
    }
    let low = 0
    let high = 1
    t = progress
    for (let step = 0; step < BISECT_STEPS; step++) {
      if (curve(x1, x2, t) < progress) low = t
      else high = t
      t = (low + high) / 2
    }
    return curve(y1, y2, t)
  }
}
