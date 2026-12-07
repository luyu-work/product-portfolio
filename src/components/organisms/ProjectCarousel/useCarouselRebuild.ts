import { useEffectEvent, useLayoutEffect, useRef } from 'react'
import { combine, listen } from '../../../lib/dom'
import { pixelRatio } from '../../../lib/tokens'
import { remapOffset } from './geometry'
import { dropSnapshots } from './handover'
import { fitGl, rebuildPieces } from './pieces'
import { resetCards } from './runtime'
import type { Geometry, Runtime } from './types'

export function useCarouselRebuild(runtime: Runtime, geometry: Geometry, renderDom: () => void, renderGl: () => void) {
  const { sceneRef, cardsRef, canvasRef, stateRef, glRef, geometryRef, introPlayedRef, fallbackRef, cardElsRef, tweenRef } = runtime
  const queue = useRef(Promise.resolve())

  const sync = async () => {
    const context = glRef.current
    const sceneEl = sceneRef.current
    const target = geometryRef.current
    const ratio = pixelRatio()
    if (!context || !sceneEl?.clientWidth || fallbackRef.current) return
    if (context.geometry === target && context.textureRatio === ratio) return
    const outdated = () => glRef.current !== context || geometryRef.current !== target || pixelRatio() !== ratio
    if (!(await rebuildPieces(context, cardElsRef.current, ratio, target, outdated))) return
    resetCards(runtime)
    fitGl(context, sceneEl)
    renderGl()
  }

  const refresh = () => (queue.current = queue.current.then(sync).catch(() => undefined))

  const refit = useEffectEvent(() => {
    const context = glRef.current
    const sceneEl = sceneRef.current
    if (!context || !sceneEl?.clientWidth) return
    if (pixelRatio() !== context.textureRatio) return void refresh()
    fitGl(context, sceneEl)
    renderGl()
  })

  useLayoutEffect(() => {
    let frame = 0
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => refit())
    }
    const canvas = canvasRef.current as HTMLCanvasElement
    const unlisten = combine(listen(window, { resize: schedule }), listen(canvas, { webglcontextrestored: schedule }))
    return () => {
      cancelAnimationFrame(frame)
      unlisten()
    }
  }, [canvasRef])

  const adopt = useEffectEvent(() => {
    const previous = geometryRef.current
    geometryRef.current = geometry
    cardElsRef.current = Array.from(cardsRef.current?.querySelectorAll<HTMLElement>('[data-card]') ?? [])
    resetCards(runtime)
    if (previous !== geometry && introPlayedRef.current) {
      tweenRef.current?.kill()
      stateRef.current.offset = remapOffset(previous, geometry, stateRef.current.offset)
    }
    dropSnapshots(runtime)
    renderDom()
    void refresh()
  })

  useLayoutEffect(() => adopt(), [geometry])

  return refresh
}
