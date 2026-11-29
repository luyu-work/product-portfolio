import gsap from 'gsap'
import { carouselMemory } from '../../../lib/carouselMemory'
import { buildTable } from './bend'
import { BEND_LENGTH, CURL, INTRO } from './config'
import { buildPieces, fitGl } from './pieces'
import type { CardPainter } from './rasterize'
import type { Geometry, Gl, Runtime } from './types'

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|software|basic render/i

type SceneArgs = {
  three: Gl['three']
  runtime: Runtime
  geometry: Geometry
  textures: CardPainter[]
  pause: () => Promise<void>
  isCancelled: () => boolean
  renderGl: () => void
}

function createRenderer(three: Gl['three'], canvas: HTMLCanvasElement) {
  const renderer = new three.WebGLRenderer({ canvas, alpha: true, antialias: false, failIfMajorPerformanceCaveat: true })
  const raw = renderer.getContext()
  const info = raw.getExtension('WEBGL_debug_renderer_info')
  const name = info ? String(raw.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  if (SOFTWARE_RENDERER.test(name)) {
    renderer.dispose()
    throw new Error('software webgl')
  }
  renderer.setClearColor(0x000000, 0)
  return renderer
}

export async function prepareScene({ three, runtime, geometry, textures, pause, isCancelled, renderGl }: SceneArgs) {
  const { canvasRef, sceneRef, stateRef, glRef, bendTableRef, bendCountRef } = runtime
  const canvas = canvasRef.current as HTMLCanvasElement
  const sceneEl = sceneRef.current as HTMLDivElement
  const renderer = createRenderer(three, canvas)
  const context: Gl = { three, renderer, camera: new three.PerspectiveCamera(), scene: new three.Scene(), pieces: [], width: 0, height: 0, ratio: 1 }
  fitGl(context, sceneEl)
  context.pieces = buildPieces(three, textures, renderer, geometry)
  context.pieces.forEach((piece) => context.scene.add(piece.mesh))
  bendCountRef.current = buildTable(BEND_LENGTH, 1 / CURL.radius, bendTableRef.current)
  for (const piece of context.pieces) {
    if (isCancelled()) return false
    renderer.initTexture(piece.texture)
    await pause()
  }
  await renderer.compileAsync(context.scene, context.camera)
  if (isCancelled()) return false
  glRef.current = context
  stateRef.current.offset = -INTRO.shift
  stateRef.current.lift = 1
  stateRef.current.front = 0
  stateRef.current.pull = 1
  canvas.style.opacity = '0'
  renderGl()
  return true
}

type PlayArgs = { runtime: Runtime; renderGl: () => void; syncHover: () => void }

export function resumeScene({ runtime, renderGl, syncHover }: PlayArgs, offset: number) {
  const { canvasRef, stateRef, introPlayedRef, interactiveRef } = runtime
  stateRef.current.offset = offset
  stateRef.current.lift = 0
  stateRef.current.front = 1
  stateRef.current.pull = 0
  if (canvasRef.current) canvasRef.current.style.opacity = '1'
  introPlayedRef.current = true
  interactiveRef.current = true
  renderGl()
  syncHover()
}

export function playIntro({ runtime, renderGl, syncHover }: PlayArgs) {
  const { canvasRef, stateRef, introPlayedRef, interactiveRef } = runtime
  const timeline = gsap.timeline({ delay: INTRO.delay })
  timeline.to(canvasRef.current, { opacity: 1, duration: INTRO.fade, ease: 'none' }, 0)
  timeline.to(stateRef.current, { offset: 0, duration: INTRO.duration, ease: INTRO.ease, onUpdate: renderGl }, 0)
  timeline.to(stateRef.current, { lift: 0, duration: INTRO.duration, ease: INTRO.liftEase, onUpdate: renderGl }, 0)
  timeline.to(stateRef.current, { front: 1, duration: INTRO.sweep.duration, ease: INTRO.sweep.ease, onUpdate: renderGl }, INTRO.sweep.delay)
  timeline.add(() => {
    stateRef.current.offset = 0
    stateRef.current.lift = 0
    stateRef.current.front = 1
    stateRef.current.pull = 0
    introPlayedRef.current = true
    interactiveRef.current = true
    carouselMemory.played = true
    renderGl()
    syncHover()
  })
  return timeline
}
