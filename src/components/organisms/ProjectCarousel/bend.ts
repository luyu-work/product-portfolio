import { clamp } from '../../../lib/math'
import { CURL, PINCH } from './config'

function bendAngle(s: number, curvature: number) {
  if (s <= 0) return 0
  const { ramp } = CURL
  if (s >= ramp) return curvature * (ramp / 2 + (s - ramp))
  const u = s / ramp
  return curvature * ramp * (u * u * u - (u * u * u * u) / 2)
}

export type Table = { x: Float32Array; z: Float32Array; theta: Float32Array }

export const newTable = (): Table => ({ x: new Float32Array(2048), z: new Float32Array(2048), theta: new Float32Array(2048) })

export function buildTable(length: number, curvature: number, table: Table) {
  const { step, maxAngle } = CURL
  const count = Math.ceil(length / step) + 2
  let x = 0
  let z = 0
  let frozen = false
  for (let i = 0; i < count; i++) {
    const raw = bendAngle(i * step, curvature)
    const theta = clamp(raw, -maxAngle, maxAngle)
    if (!frozen && Math.abs(raw) >= maxAngle && i > 0) frozen = true
    if (i > 0 && !frozen) {
      const prev = table.theta[i - 1]
      const mid = (prev + theta) / 2
      x += Math.cos(mid) * step
      z += Math.sin(mid) * step
    }
    table.x[i] = x
    table.z[i] = z
    table.theta[i] = theta
  }
  return count
}

export function smooth(value: number) {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

export function pinchAt(s: number) {
  const { lead, peak, length } = PINCH
  return s < peak ? smooth((s + lead) / (lead + peak)) : 1 - smooth((s - peak) / (length - peak))
}
