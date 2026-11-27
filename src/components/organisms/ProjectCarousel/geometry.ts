import { readToken } from '../../../lib/tokens'
import { CURL } from './config'
import type { Geometry, Project } from './types'

export function buildGeometry(projects: Project[]): Geometry {
  const wide = readToken('--size-card-wide')
  const narrow = readToken('--size-card-narrow')
  const gap = readToken('--space-16')
  const page = readToken('--size-page-width')
  const height = readToken('--size-card-height')
  const widths = projects.map((project) => (project.size === 'narrow' ? narrow : wide))

  const starts: number[] = []
  let cursor = 0
  widths.forEach((width) => {
    starts.push(cursor)
    cursor += width + gap
  })

  const max = Math.max(cursor - gap - page, 0)
  const snaps = [...new Set(starts.map((start) => Math.min(start, max)))]
  const curlStart = page - CURL.fromRight
  return { widths, starts, curlStart, max, snaps, page, height }
}
