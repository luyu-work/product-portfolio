import type { MutableRefObject, RefObject } from 'react'
import type { CardPainter, CardState } from './rasterize'
import type { BufferGeometry, CanvasTexture, Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three'

import type { CaseStudy } from '../../../i18n/types'

export type Project = {
  slug: string
  title: string
  description: string
  image: string
  ui?: string
  uiRounded?: boolean
  action: string
  size?: 'wide' | 'narrow'
  study?: CaseStudy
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
  three: typeof import('./three')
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
  stateRef: MutableRefObject<RibbonState>
  glRef: MutableRefObject<Gl | null>
  introPlayedRef: MutableRefObject<boolean>
  interactiveRef: MutableRefObject<boolean>
  fallbackRef: MutableRefObject<boolean>
  cardElsRef: MutableRefObject<HTMLElement[]>
  hoversRef: MutableRefObject<number[]>
  revealsRef: MutableRefObject<number[]>
  hoverIndexRef: MutableRefObject<number>
  tweenRef: MutableRefObject<gsap.core.Tween | null>
  movingRef: MutableRefObject<boolean>
  bendTableRef: MutableRefObject<import('./bend').Table>
  bendCountRef: MutableRefObject<number>
}
