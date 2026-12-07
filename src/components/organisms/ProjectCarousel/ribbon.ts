import type { BufferAttribute } from 'three'
import { clamp, mix } from '../../../lib/math'
import { CURL, FLY, FRONT_RUNOUT, PINCH, PULL, SHADE } from './config'
import { pinchAt, smooth, type Table } from './bend'
import type { Geometry, Gl, RibbonState } from './types'

type Bend = { table: Table; count: number }

export function layoutRibbon(context: Gl, state: RibbonState, geometry: Geometry, bend: Bend) {
  const { lift, front, pull, scale } = state
  const { starts, widths, curlStart, page, height } = geometry
  const ratio = context.ratio
  const offset = Math.round(state.offset * ratio) / ratio
  const bendStart = curlStart + front * (starts[starts.length - 1] + widths[widths.length - 1] - curlStart + FRONT_RUNOUT)
  const left = context.width / 2 - page / 2
  const snap = Math.round(left * ratio) / ratio - left
  const half = height / 2

  context.pieces.forEach((piece) => {
    const center = Math.round((piece.start - offset) * ratio) / ratio + piece.width / 2
    const position = piece.geometry.getAttribute('position') as BufferAttribute
    const color = piece.geometry.getAttribute('color') as BufferAttribute
    for (let i = 0; i < piece.columns; i++) {
      const rigid = center + (i / (piece.columns - 1) - 0.5) * piece.width * scale
      const weight = 1 - smooth((rigid - (PULL.at - PULL.soft)) / PULL.soft)
      const along = rigid - Math.max(-offset, 0) * pull * PULL.strength * weight
      let x = along
      let pivot = 0
      let z = 0
      let theta = 0
      let fly = 0
      const narrow = pinchAt(along - bendStart)
      if (along > bendStart) {
        const { x: tx, z: tz, theta: tt } = bend.table
        const s = (along - bendStart) / CURL.step
        const index = Math.min(Math.floor(s), bend.count - 2)
        const f = s - index
        pivot = bendStart
        fly = FLY.z * clamp((along - bendStart - FLY.start) / FLY.length, 0, 1) ** FLY.power
        x = bendStart + mix(tx[index], tx[index + 1], f)
        z = mix(tz[index], tz[index + 1], f)
        theta = mix(tt[index], tt[index + 1], f)
      }
      const bulge = Math.max(1 - Math.cos(theta), 0)
      const worldX = pivot - page / 2 + snap + (x - pivot) * (1 + CURL.spread * bulge)
      const reach = half * scale * (1 + CURL.flare * bulge - PINCH.amount * narrow)
      const depth = z + PINCH.lift * narrow + fly - lift * CURL.lift
      position.setXYZ(i * 2, worldX, reach, depth)
      position.setXYZ(i * 2 + 1, worldX, -reach, depth)
      const light = 1 - Math.min(bulge * SHADE, 1) + PINCH.glow * narrow
      color.setXYZ(i * 2, light, light, light)
      color.setXYZ(i * 2 + 1, light, light, light)
    }
    position.needsUpdate = true
    color.needsUpdate = true
  })
}
