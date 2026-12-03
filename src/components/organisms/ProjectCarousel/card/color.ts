import { mix } from '../../../../lib/math'

type Rgba = { r: number; g: number; b: number; a: number }

function parseHex(value: string): Rgba | null {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value)
  if (!match) return null
  const n = parseInt(match[1], 16)
  return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: match[2] ? parseInt(match[2], 16) / 255 : 1 }
}

export function mixColor(from: string, to: string, t: number) {
  const a = parseHex(from)
  const b = parseHex(to)
  if (t <= 0 || !a || !b) return from
  if (t >= 1) return to
  return `rgba(${mix(a.r, b.r, t)}, ${mix(a.g, b.g, t)}, ${mix(a.b, b.b, t)}, ${mix(a.a, b.a, t)})`
}
