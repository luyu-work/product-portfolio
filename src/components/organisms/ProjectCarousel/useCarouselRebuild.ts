import { useEffectEvent, useLayoutEffect, useRef } from 'react'
import { listen } from '../../../lib/dom'
import { pixelRatio } from '../../../lib/tokens'
import { remapOffset } from './geometry'
import { fitGl, rebuildPieces } from './pieces'
import { resetCards } from './runtime'
import type { Geometry, Runtime } from './types'

export function useCarouselRebuild(runtime: Runtime, geometry: Geometry, renderDom: () => void, renderGl: () => void) {
  const { sceneRef, cardsRef, stateRef, glRef, geometryRef, introPlayedRef, fallbackRef, cardElsRef, tweenRef, movingRef } = runtime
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
    const unlisten = listen(window, {
      resize: () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => refit())
      },
    })
    return () => {
      cancelAnimationFrame(frame)
      unlisten()
    }
  }, [])

  const adopt = useEffectEvent(() => {
    const previous = geometryRef.current
    geometryRef.current = geometry
    cardElsRef.current = Array.from(cardsRef.current?.querySelectorAll<HTMLElement>('[data-card]') ?? [])
    resetCards(runtime)
    if (previous !== geometry && introPlayedRef.current) {
      tweenRef.current?.kill()
      movingRef.current = false
      stateRef.current.offset = remapOffset(previous, geometry, stateRef.current.offset)
    }
    renderDom()
    void refresh()
  })

  useLayoutEffect(() => adopt(), [geometry])

  return refresh
}
