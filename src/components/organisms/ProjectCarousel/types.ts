import type { MutableRefObject, RefObject } from 'react'
import type { CardPainter, CardState } from './rasterize'
import type { BufferGeometry, CanvasTexture, Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three'

import type { ProjectDetails } from '../../../i18n/types'

export type Project = {
  slug: string
  title: string
  description: string
  image: string
  ui?: string
  uiRounded?: boolean
  action: string
  size?: 'wide' | 'narrow'
  details?: ProjectDetails
}

export type CarouselHandle = { step: (direction: 1 | -1) => void }

export type Geometry = { widths: number[]; starts: number[]; curlStart: number; max: number; snaps: number[]; page: number; height: number }

export type Piece = {
  mesh: Mesh
  geometry: BufferGeometry
  texture: CanvasTexture
  painter: CardPainter
  painted: CardState
  columns: number
  start: number
  width: number
}

export type Gl = {
  three: typeof import('three')
  renderer: WebGLRenderer
  camera: PerspectiveCamera
  scene: Scene
  pieces: Piece[]
  width: number
  height: number
  ratio: number
}

export type DragState = {
  startX: number
  base: number
  moved: boolean
  lastX: number
  lastTime: number
  velocity: number
  startTime: number
}

export type RibbonState = { offset: number; lift: number; front: number; pull: number }

export type Runtime = {
  sceneRef: RefObject<HTMLDivElement | null>
  cardsRef: RefObject<HTMLDivElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  state: MutableRefObject<RibbonState>
  gl: MutableRefObject<Gl | null>
  introPlayed: MutableRefObject<boolean>
  interactive: MutableRefObject<boolean>
  fallback: MutableRefObject<boolean>
  cardEls: MutableRefObject<HTMLElement[]>
  hovers: MutableRefObject<number[]>
  reveals: MutableRefObject<number[]>
  hoverIndex: MutableRefObject<number>
  tween: MutableRefObject<gsap.core.Tween | null>
  bendTable: MutableRefObject<import('./bend').Table>
  bendCount: MutableRefObject<number>
}
