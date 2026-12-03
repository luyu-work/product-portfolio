import { useMemo, useRef, type Ref } from 'react'
import type { Project } from '../../../content/projects'
import { cssVars } from '../../../lib/cssVars'
import { ProjectCard } from '../ProjectCard/ProjectCard'
import { buildGeometry } from './geometry'
import styles from './ProjectCarousel.module.css'
import { useRuntime } from './runtime'
import type { CarouselHandle, DragState } from './types'
import { useCarouselHover } from './useCarouselHover'
import { useCarouselInput } from './useCarouselInput'
import { useCarouselIntro } from './useCarouselIntro'
import { useCarouselRebuild } from './useCarouselRebuild'
import { useCarouselRender } from './useCarouselRender'
import { useCarouselReveal } from './useCarouselReveal'
import { usePageWidth } from './usePageWidth'

export type { CarouselHandle }

type ProjectCarouselProps = { ref?: Ref<CarouselHandle>; projects: Project[]; active: boolean; onOpen: (card: number) => void }

export function ProjectCarousel({ ref, projects, active, onOpen }: ProjectCarouselProps) {
  const page = usePageWidth()
  const geometry = useMemo(() => buildGeometry(projects, page), [projects, page])
  const runtime = useRuntime(geometry)
  const { sceneRef, cardsRef, canvasRef } = runtime
  const dragRef = useRef<DragState | null>(null)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const { renderDom, renderGl, render } = useCarouselRender(runtime)
  const { cardAt, setHover, syncHover } = useCarouselHover(runtime, render, pointerRef, dragRef)
  const input = useCarouselInput(runtime, geometry, ref, pointerRef, dragRef, {
    render,
    syncHover,
    setHover,
    cardAt,
    open: onOpen,
    dragging: (on) => sceneRef.current?.classList.toggle(styles.dragging, on),
  })

  const refresh = useCarouselRebuild(runtime, geometry, renderDom, renderGl)
  useCarouselIntro(runtime, { renderDom, renderGl, renderFrame: render, syncHover, refresh })
  useCarouselReveal(runtime, active, renderGl, refresh)

  return (
    <div className={styles.scene} ref={sceneRef} hidden={!active} style={cssVars({ '--size-card-height': `${geometry.height}px` })} {...input}>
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
