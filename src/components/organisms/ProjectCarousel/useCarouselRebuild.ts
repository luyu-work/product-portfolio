import { useEffectEvent, useLayoutEffect, useRef } from 'react'
import { listen } from '../../../lib/dom'
import { pixelRatio } from '../../../lib/tokens'
import { fitGl, rebuildPieces } from './pieces'
import { resetCards } from './runtime'
import type { Geometry, Gl, Runtime } from './types'

export function useCarouselRebuild(runtime: Runtime, geometry: Geometry, renderGl: () => void) {
  const { sceneRef, glRef, fallbackRef, cardElsRef } = runtime
  const rebuilding = useRef(false)
  const builtFor = useRef(geometry)

  const rebuild = async (context: Gl, isCancelled: () => boolean) => {
    const done = await rebuildPieces(context, cardElsRef.current, pixelRatio(), geometry, isCancelled)
    if (done) resetCards(runtime)
    return done
  }

  const refit = useEffectEvent(async (isCancelled: () => boolean) => {
    const context = glRef.current
    const sceneEl = sceneRef.current
    if (!context || !sceneEl || sceneEl.clientWidth === 0 || rebuilding.current) return
    if (pixelRatio() !== context.ratio) {
      rebuilding.current = true
      const done = await rebuild(context, isCancelled)
      rebuilding.current = false
      if (!done) return
    }
    fitGl(context, sceneEl)
    renderGl()
  })

  useLayoutEffect(() => {
    let cancelled = false
    let frame = 0
    const unlisten = listen(window, {
      resize: () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => void refit(() => cancelled))
      },
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      unlisten()
    }
  }, [])

  const refresh = async (isCancelled: () => boolean) => {
    if (builtFor.current === geometry || !sceneRef.current?.clientWidth) return
    const context = glRef.current
    if (context && !fallbackRef.current && !(await rebuild(context, isCancelled))) return
    builtFor.current = geometry
    renderGl()
  }

  const update = useEffectEvent(() => {
    let stale = false
    void refresh(() => stale)
    return () => {
      stale = true
    }
  })

  useLayoutEffect(() => update(), [geometry])

  return refresh
}
