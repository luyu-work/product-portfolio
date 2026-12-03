import { useEffectEvent, useLayoutEffect, useMemo, useRef, type Ref } from 'react'
import type { Project } from '../../../content/projects'
import { ProjectCard } from '../ProjectCard/ProjectCard'
import { buildGeometry } from './geometry'
import styles from './ProjectCarousel.module.css'
import { resetCards, useRuntime } from './runtime'
import type { CarouselHandle, DragState } from './types'
import { useCarouselHover } from './useCarouselHover'
import { useCarouselInput } from './useCarouselInput'
import { useCarouselIntro } from './useCarouselIntro'
import { useCarouselRebuild } from './useCarouselRebuild'
import { useCarouselRender } from './useCarouselRender'
import { useCarouselReveal } from './useCarouselReveal'

export type { CarouselHandle }

type ProjectCarouselProps = { ref?: Ref<CarouselHandle>; projects: Project[]; active: boolean; onOpen: (card: number) => void }

export function ProjectCarousel({ ref, projects, active, onOpen }: ProjectCarouselProps) {
  const geometry = useMemo(() => buildGeometry(projects), [projects])
  const runtime = useRuntime()
  const { sceneRef, cardsRef, canvasRef, cardElsRef } = runtime
  const dragRef = useRef<DragState | null>(null)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const { renderDom, renderGl, render } = useCarouselRender(runtime, geometry)
  const { cardAt, setHover, syncHover } = useCarouselHover(runtime, geometry, render, pointerRef, dragRef)
  const input = useCarouselInput(runtime, geometry, ref, pointerRef, dragRef, {
    render,
    syncHover,
    setHover,
    cardAt,
    open: onOpen,
    dragging: (on) => sceneRef.current?.classList.toggle(styles.dragging, on),
  })

  const collectCards = useEffectEvent(() => {
    cardElsRef.current = Array.from(cardsRef.current?.querySelectorAll<HTMLElement>('[data-card]') ?? [])
    resetCards(runtime)
    renderDom()
  })

  useLayoutEffect(() => collectCards(), [geometry])
  useCarouselIntro(runtime, geometry, { renderDom, renderGl, renderFrame: render, syncHover })
  const refresh = useCarouselRebuild(runtime, geometry, renderGl)
  useCarouselReveal(runtime, active, renderGl, refresh)

  return (
    <div className={styles.scene} ref={sceneRef} hidden={!active} {...input}>
      <div className={styles.cards} ref={cardsRef}>
        {projects.map((project, card) => (
          <div className={styles.card} key={project.slug} style={{ width: geometry.widths[card] }} data-card>
            <ProjectCard {...project} />
          </div>
        ))}
      </div>
      <canvas className={styles.canvas} ref={canvasRef} />
    </div>
  )
}
