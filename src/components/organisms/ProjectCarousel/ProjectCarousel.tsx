import { forwardRef, useLayoutEffect, useMemo, useRef } from 'react'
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
    state: useRef<RibbonState>({ offset: 0, lift: 0, front: 0, pull: 0 }),
    gl: useRef<Gl | null>(null),
    introPlayed: useRef(false),
    interactive: useRef(false),
    fallback: useRef(false),
    cardEls: useRef<HTMLElement[]>([]),
    hovers: useRef<number[]>([]),
    reveals: useRef<number[]>([]),
    hoverIndex: useRef(-1),
    tween: useRef<gsap.core.Tween | null>(null),
    bendTable: useRef(newTable()),
    bendCount: useRef(0),
  }
  const drag = useRef<DragState | null>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const { sceneRef, cardsRef, canvasRef, state, gl, fallback, cardEls, hovers, reveals, bendTable, bendCount } = runtime
  const { starts, widths } = geometry

  const renderDom = () => {
    const { offset } = state.current
    cardEls.current.forEach((element, card) => {
      element.style.transform = `translate3d(${starts[card] - offset}px, 0, 0)`
    })
  }

  const renderGl = () => {
    const context = gl.current
    if (!context) return
    layoutRibbon(context, state.current, geometry, { table: bendTable.current, count: bendCount.current })
    paintPieces(context, hovers.current, reveals.current)
    context.renderer.render(context.scene, context.camera)
  }

  const render = () => {
    if (gl.current && !fallback.current) renderGl()
    else renderDom()
  }

  const { cardAt, setHover, syncHover } = useCarouselHover(runtime, geometry, render, pointer, drag)
  const input = useCarouselInput(runtime, geometry, ref, pointer, drag, {
    render,
    syncHover,
    setHover,
    dragging: (on) => sceneRef.current?.classList.toggle(styles.dragging, on),
    cardAt,
    open: onOpen,
  })

  useLayoutEffect(() => {
    cardEls.current = Array.from(cardsRef.current?.querySelectorAll<HTMLElement>('[data-card]') ?? [])
    hovers.current = cardEls.current.map(() => 0)
    reveals.current = cardEls.current.map(() => 0)
    renderDom()
  }, [geometry])

  useCarouselIntro(runtime, geometry, active, { renderDom, renderGl, syncHover })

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
