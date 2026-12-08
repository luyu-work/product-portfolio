import { afterFrames } from '../../../lib/async'
import { pixelRatio } from '../../../lib/tokens'
import { LANDING, REST_POSE } from './config'
import { releaseGl } from './pieces'
import styles from './ProjectCarousel.module.css'
import type { Runtime } from './types'

const SNAPSHOT = 'data-snapshot'

const snapshotsOf = ({ sceneRef }: Runtime) => sceneRef.current?.querySelectorAll<HTMLCanvasElement>(`[${SNAPSHOT}]`) ?? []

export function adoptDom({ sceneRef, cardsRef, fallbackRef, interactiveRef, introPlayedRef }: Runtime) {
  sceneRef.current?.classList.add(styles.native)
  fallbackRef.current = true
  interactiveRef.current = true
  introPlayedRef.current = true
  if (cardsRef.current) Object.assign(cardsRef.current.style, { opacity: '1', pointerEvents: 'auto' })
}

export function dropSnapshots(runtime: Runtime) {
  snapshotsOf(runtime).forEach((snapshot) => snapshot.remove())
  runtime.sceneRef.current?.classList.remove(styles.snapshots)
}

function showSnapshots({ glRef, sceneRef, cardElsRef }: Runtime) {
  glRef.current?.pieces.forEach(({ painter }, card) => {
    painter.canvas.setAttribute(SNAPSHOT, '')
    painter.canvas.className = styles.snapshot
    cardElsRef.current[card]?.append(painter.canvas)
  })
  sceneRef.current?.classList.add(styles.snapshots)
}

export function warmCards({ cardsRef, stateRef }: Runtime, renderDom: () => void) {
  const { offset } = stateRef.current
  stateRef.current.offset = REST_POSE.offset
  renderDom()
  stateRef.current.offset = offset
  const cards = cardsRef.current
  if (!cards) return
  const below = Math.max(cards.getBoundingClientRect().bottom - window.innerHeight, 0)
  Object.assign(cards.style, { opacity: String(LANDING.warm), translate: `0 ${-below}px` })
  afterFrames(2, () => {
    cards.style.translate = ''
  })
}

const faces = ({ cardElsRef }: Runtime) => cardElsRef.current.map((card) => card.lastElementChild as HTMLElement)

function showCards(runtime: Runtime, renderDom: () => void, snapshots: boolean) {
  const { sceneRef, stateRef } = runtime
  const ratio = pixelRatio()
  stateRef.current.offset = Math.round(stateRef.current.offset * ratio) / ratio
  adoptDom(runtime)
  if (snapshots) showSnapshots(runtime)
  sceneRef.current?.classList.add(styles.landing)
  faces(runtime).forEach((face) => (face.style.willChange = 'transform'))
  renderDom()
}

export function addLanding(timeline: gsap.core.Timeline, runtime: Runtime, renderGl: () => void, renderDom: () => void, snapshots: boolean) {
  const { glRef, sceneRef, canvasRef, cardsRef, stateRef } = runtime
  const mix = { value: 0 }
  const blend = () => {
    if (canvasRef.current) canvasRef.current.style.opacity = String(1 - mix.value)
    if (cardsRef.current) cardsRef.current.style.opacity = String(mix.value)
  }
  const grow = () => {
    faces(runtime).forEach((face) => (face.style.transform = `scale(${stateRef.current.scale})`))
    if (glRef.current) renderGl()
  }
  const release = () => {
    if (glRef.current) releaseGl(glRef.current)
    glRef.current = null
    sceneRef.current?.classList.remove(styles.landing)
  }
  const settle = () => faces(runtime).forEach((face) => Object.assign(face.style, { transform: '', willChange: '' }))

  timeline.add(() => {
    showCards(runtime, renderDom, snapshots)
    grow()
    blend()
  })
  timeline.addLabel('landing')
  timeline.to(stateRef.current, { scale: REST_POSE.scale, duration: LANDING.duration, ease: LANDING.ease, onUpdate: grow }, 'landing')
  timeline.to(mix, { value: 1, duration: LANDING.fade, ease: 'none', onUpdate: blend, onComplete: release }, 'landing')
  timeline.add(settle)
}
