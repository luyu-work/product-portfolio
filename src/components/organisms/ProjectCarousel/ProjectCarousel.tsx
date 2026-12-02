import { forwardRef, useEffectEvent, useLayoutEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ProjectCard } from '../ProjectCard/ProjectCard'
import { layoutRibbon } from './ribbon'
import { paintPieces } from './pieces'
import { newTable } from './bend'
import { buildGeometry } from './geometry'
import { useCarouselHover } from './useCarouselHover'
import { useCarouselInput } from './useCarouselInput'
import { useCarouselIntro } from './useCarouselIntro'
import type { CarouselHandle, DragState, Gl, Project, RibbonState, Runtime } from './types'
import styles from './ProjectCarousel.module.css'

export type { CarouselHandle, Project }

type ProjectCarouselProps = { projects: Project[]; active: boolean; onOpen: (card: number) => void }

export const ProjectCarousel = forwardRef<CarouselHandle, ProjectCarouselProps>(function ProjectCarousel({ projects, active, onOpen }, ref) {
  const geometry = useMemo(() => buildGeometry(projects), [projects])
  const runtime: Runtime = {
    sceneRef: useRef<HTMLDivElement>(null),
    cardsRef: useRef<HTMLDivElement>(null),
    canvasRef: useRef<HTMLCanvasElement>(null),
    stateRef: useRef<RibbonState>({ offset: 0, lift: 0, front: 0, pull: 0 }),
    glRef: useRef<Gl | null>(null),
    introPlayedRef: useRef(false),
    interactiveRef: useRef(false),
    fallbackRef: useRef(false),
    cardElsRef: useRef<HTMLElement[]>([]),
    hoversRef: useRef<number[]>([]),
    revealsRef: useRef<number[]>([]),
    hoverIndexRef: useRef(-1),
    tweenRef: useRef<gsap.core.Tween | null>(null),
    movingRef: useRef(false),
    bendTableRef: useRef(newTable()),
    bendCountRef: useRef(0),
  }
  const dragRef = useRef<DragState | null>(null)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const { sceneRef, cardsRef, canvasRef, stateRef, glRef, fallbackRef, cardElsRef, hoversRef, revealsRef, bendTableRef, bendCountRef } = runtime
  const { starts, widths } = geometry

  const renderDom = () => {
    const { offset } = stateRef.current
    cardElsRef.current.forEach((element, card) => {
      element.style.transform = `translate3d(${starts[card] - offset}px, 0, 0)`
    })
  }

  const renderGl = () => {
    const context = glRef.current
    if (!context) return
    layoutRibbon(context, stateRef.current, geometry, { table: bendTableRef.current, count: bendCountRef.current })
    paintPieces(context, hoversRef.current, revealsRef.current)
    context.renderer.render(context.scene, context.camera)
  }

  const draw = useRef(() => {})
  draw.current = () => {
    if (glRef.current && !fallbackRef.current) renderGl()
    else renderDom()
  }
  const queued = useRef(false)
  const flush = useRef(() => {
    gsap.ticker.remove(flush.current)
    queued.current = false
    draw.current()
  })
  const render = () => {
    if (queued.current) return
    queued.current = true
    gsap.ticker.add(flush.current)
  }
  useLayoutEffect(() => {
    const pending = flush.current
    return () => {
      gsap.ticker.remove(pending)
      queued.current = false
    }
  }, [])

  const { cardAt, setHover, syncHover } = useCarouselHover(runtime, geometry, render, pointerRef, dragRef)
  const input = useCarouselInput(runtime, geometry, ref, pointerRef, dragRef, {
    render,
    syncHover,
    setHover,
    dragging: (on) => sceneRef.current?.classList.toggle(styles.dragging, on),
    cardAt,
    open: onOpen,
  })

  const collectCards = useEffectEvent(() => {
    cardElsRef.current = Array.from(cardsRef.current?.querySelectorAll<HTMLElement>('[data-card]') ?? [])
    hoversRef.current = cardElsRef.current.map(() => 0)
    revealsRef.current = cardElsRef.current.map(() => 0)
    renderDom()
  })

  useLayoutEffect(() => collectCards(), [geometry])

  useCarouselIntro(runtime, geometry, active, { renderDom, renderGl, renderFrame: render, syncHover })

  return (
    <div className={styles.scene} ref={sceneRef} hidden={!active} {...input}>
      <div className={styles.cards} ref={cardsRef}>
        {projects.map((project, card) => (
          <div className={styles.card} key={card} style={{ width: widths[card] }} data-card>
            <ProjectCard {...project} />
          </div>
        ))}
      </div>
      <canvas className={styles.canvas} ref={canvasRef} />
    </div>
  )
})
