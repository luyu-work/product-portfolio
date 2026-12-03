import gsap from 'gsap'
import { carouselMemory } from '../../../lib/memory'
import { buildTable } from './bend'
import type { CardPainter } from './card/painter'
import { BEND_LENGTH, CURL, INTRO, REST_POSE, START_POSE } from './config'
import { buildPieces, fitGl, releaseGl } from './pieces'
import type { Geometry, Gl, Runtime } from './types'

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|software|basic render/i

type SceneArgs = {
  three: Gl['three']
  runtime: Runtime
  geometry: Geometry
  ratio: number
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

export async function prepareScene({ three, runtime, geometry, ratio, textures, pause, isCancelled, renderGl }: SceneArgs) {
  const { canvasRef, sceneRef, stateRef, glRef, bendTableRef, bendCountRef } = runtime
  const canvas = canvasRef.current as HTMLCanvasElement
  const sceneEl = sceneRef.current as HTMLDivElement
  const renderer = createRenderer(three, canvas)
  const context: Gl = { three, renderer, camera: new three.PerspectiveCamera(), scene: new three.Scene(), pieces: [], width: 0, height: 0, ratio: 1, geometry, textureRatio: ratio }
  fitGl(context, sceneEl)
  context.pieces = buildPieces(three, textures, renderer, geometry)
  context.pieces.forEach((piece) => context.scene.add(piece.mesh))
  bendCountRef.current = buildTable(BEND_LENGTH, 1 / CURL.radius, bendTableRef.current)
  const abandon = () => {
    releaseGl(context)
    return false
  }
  for (const piece of context.pieces) {
    if (isCancelled()) return abandon()
    renderer.initTexture(piece.texture)
    await pause()
  }
  await renderer.compileAsync(context.scene, context.camera)
  if (isCancelled()) return abandon()
  glRef.current = context
  Object.assign(stateRef.current, START_POSE)
  canvas.style.opacity = '0'
  renderGl()
  return true
}

type PlayArgs = { runtime: Runtime; renderGl: () => void; syncHover: () => void }

function arrive({ runtime, renderGl, syncHover }: PlayArgs, offset: number) {
  const { stateRef, introPlayedRef, interactiveRef } = runtime
  Object.assign(stateRef.current, REST_POSE, { offset })
  introPlayedRef.current = true
  interactiveRef.current = true
  renderGl()
  syncHover()
}

export function resumeScene(args: PlayArgs, offset: number) {
  const canvas = args.runtime.canvasRef.current
  if (canvas) canvas.style.opacity = '1'
  arrive(args, offset)
}

export function playIntro(args: PlayArgs) {
  const { runtime, renderGl } = args
  const { canvasRef, stateRef } = runtime
  const timeline = gsap.timeline({ delay: INTRO.delay })
  timeline.to(canvasRef.current, { opacity: 1, duration: INTRO.fade, ease: 'none' }, 0)
  timeline.to(stateRef.current, { offset: 0, duration: INTRO.duration, ease: INTRO.ease, onUpdate: renderGl }, 0)
  timeline.to(stateRef.current, { lift: 0, duration: INTRO.duration, ease: INTRO.liftEase, onUpdate: renderGl }, 0)
  timeline.to(stateRef.current, { front: 1, duration: INTRO.sweep.duration, ease: INTRO.sweep.ease, onUpdate: renderGl }, INTRO.sweep.delay)
  timeline.add(() => {
    carouselMemory.played = true
    arrive(args, 0)
  })
  return timeline
}
