import type { Project } from '../../../content/projects'
import type { Track } from '../../../lib/memory'
import { readToken } from '../../../lib/tokens'
import { CURL } from './config'
import type { Geometry } from './types'

export const nearestSnap = (snaps: number[], value: number) => snaps.reduce((best, snap) => (Math.abs(snap - value) < Math.abs(best - value) ? snap : best), snaps[0] ?? 0)

export function remapOffset(from: Track, to: Track, offset: number) {
  if (from.max > 0 && offset >= from.max - 1) return to.max
  const card = from.starts.indexOf(nearestSnap(from.starts, offset))
  return nearestSnap(to.snaps, to.starts[card] ?? 0)
}

export function buildGeometry(projects: Project[], page: number): Geometry {
  const wide = Math.min(readToken('--size-card-wide'), page)
  const narrow = Math.min(readToken('--size-card-narrow'), page)
  const gap = readToken('--space-card-gap')
  const height = Math.round(readToken('--size-card-height') - (readToken('--size-card-wide') - wide) / readToken('--ratio-card-ui'))
  const widths = projects.map((project) => (project.size === 'narrow' ? narrow : wide))

  const starts: number[] = []
  let cursor = 0
  widths.forEach((width) => {
    starts.push(cursor)
    cursor += width + gap
  })

  const max = Math.max(cursor - gap - page, 0)
  const snaps = [...new Set(starts.map((start) => Math.min(start, max)))]
  const curlStart = Math.max(page - CURL.fromRight, wide)
  return { widths, starts, curlStart, max, snaps, page, height }
}
