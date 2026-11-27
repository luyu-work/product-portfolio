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
  const { canvasRef, sceneRef, state, gl, bendTable, bendCount } = runtime
  const canvas = canvasRef.current as HTMLCanvasElement
  const sceneEl = sceneRef.current as HTMLDivElement
  const renderer = createRenderer(three, canvas)
  const context: Gl = { three, renderer, camera: new three.PerspectiveCamera(), scene: new three.Scene(), pieces: [], width: 0, height: 0, ratio: 1 }
  fitGl(context, sceneEl)
  context.pieces = buildPieces(three, textures, renderer, geometry)
  context.pieces.forEach((piece) => context.scene.add(piece.mesh))
  bendCount.current = buildTable(BEND_LENGTH, 1 / CURL.radius, bendTable.current)
  for (const piece of context.pieces) {
    if (isCancelled()) return false
    renderer.initTexture(piece.texture)
    await pause()
  }
  await renderer.compileAsync(context.scene, context.camera)
  if (isCancelled()) return false
  gl.current = context
  state.current.offset = -INTRO.shift
  state.current.lift = 1
  state.current.front = 0
  state.current.pull = 1
  canvas.style.opacity = '0'
  renderGl()
  return true
}

type PlayArgs = { runtime: Runtime; renderGl: () => void; syncHover: () => void }

export function resumeScene({ runtime, renderGl, syncHover }: PlayArgs, offset: number) {
  const { canvasRef, state, introPlayed, interactive } = runtime
  state.current.offset = offset
  state.current.lift = 0
  state.current.front = 1
  state.current.pull = 0
  if (canvasRef.current) canvasRef.current.style.opacity = '1'
  introPlayed.current = true
  interactive.current = true
  renderGl()
  syncHover()
}

export function playIntro({ runtime, renderGl, syncHover }: PlayArgs) {
  const { canvasRef, state, introPlayed, interactive } = runtime
  const timeline = gsap.timeline({ delay: INTRO.delay })
  timeline.to(canvasRef.current, { opacity: 1, duration: INTRO.fade, ease: 'none' }, 0)
  timeline.to(state.current, { offset: 0, duration: INTRO.duration, ease: INTRO.ease, onUpdate: renderGl }, 0)
  timeline.to(state.current, { lift: 0, duration: INTRO.duration, ease: INTRO.liftEase, onUpdate: renderGl }, 0)
  timeline.to(state.current, { front: 1, duration: INTRO.sweep.duration, ease: INTRO.sweep.ease, onUpdate: renderGl }, INTRO.sweep.delay)
  timeline.add(() => {
    state.current.offset = 0
    state.current.lift = 0
    state.current.front = 1
    state.current.pull = 0
    introPlayed.current = true
    interactive.current = true
    carouselMemory.played = true
    renderGl()
    syncHover()
  })
  return timeline
}
