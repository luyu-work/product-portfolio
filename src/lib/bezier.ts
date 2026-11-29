const NEWTON_STEPS = 8
const BISECT_STEPS = 20
const EPSILON = 1e-6
const LINEAR: Bezier = [0, 0, 1, 1]

export type Bezier = [number, number, number, number]

const curve = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
const slope = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t
const mix = (from: number, to: number, t: number) => from + (to - from) * t

function solve([x1, , x2]: Bezier, progress: number) {
  if (progress <= 0 || progress >= 1) return progress
  let t = progress
  for (let step = 0; step < NEWTON_STEPS; step++) {
    const error = curve(x1, x2, t) - progress
    const derivative = slope(x1, x2, t)
    if (Math.abs(error) < EPSILON) return t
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
  return t
}

export function readBezier(value: string): Bezier {
  const points = (value.match(/-?[\d.]+/g) ?? []).map(Number)
  return points.length === 4 && points.every(Number.isFinite) ? (points as Bezier) : LINEAR
}

export function easeOf(bezier: Bezier) {
  const [, y1, , y2] = bezier
  return (progress: number) => (progress <= 0 || progress >= 1 ? progress : curve(y1, y2, solve(bezier, progress)))
}

export const cssBezier = ([x1, y1, x2, y2]: Bezier) => `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`

export function trimBezier(bezier: Bezier, cut: number): Bezier {
  if (cut >= 1) return bezier
  const [x1, y1, x2, y2] = bezier
  const t = solve(bezier, cut)
  const end = easeOf(bezier)(cut)
  const ax = mix(0, x1, t)
  const ay = mix(0, y1, t)
  const bx = mix(ax, mix(x1, x2, t), t)
  const by = mix(ay, mix(y1, y2, t), t)
  return [ax / cut, ay / end, bx / cut, by / end]
}
