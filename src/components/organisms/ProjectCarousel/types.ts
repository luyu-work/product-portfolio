import type { RefObject } from 'react'
import type { BufferGeometry, CanvasTexture, Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { Table } from './bend'
import type { CardPainter, CardState } from './card/painter'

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
  geometry: Geometry
  textureRatio: number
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
  stateRef: RefObject<RibbonState>
  glRef: RefObject<Gl | null>
  geometryRef: RefObject<Geometry>
  introPlayedRef: RefObject<boolean>
  interactiveRef: RefObject<boolean>
  fallbackRef: RefObject<boolean>
  cardElsRef: RefObject<HTMLElement[]>
  hoversRef: RefObject<number[]>
  revealsRef: RefObject<number[]>
  hoverIndexRef: RefObject<number>
  tweenRef: RefObject<gsap.core.Tween | null>
  movingRef: RefObject<boolean>
  bendTableRef: RefObject<Table>
  bendCountRef: RefObject<number>
}
