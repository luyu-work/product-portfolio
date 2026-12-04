import { useEffectEvent, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { sleep } from '../../../lib/async'
import { decodeWithin } from '../../../lib/images'
import { carouselMemory } from '../../../lib/memory'
import { pixelRatio } from '../../../lib/tokens'
import { watchArrival } from './arrival'
import { PAGE_INTRO_MS, PAGE_READY_MS } from './config'
import { nearestSnap, remapOffset } from './geometry'
import { fitGl, rasterizeAll, releaseGl } from './pieces'
import styles from './ProjectCarousel.module.css'
import { playIntro, prepareScene, resumeScene } from './scene'
import { showStill, takeStill } from './still'
import type { Gl, Runtime } from './types'

type IntroApi = { renderDom: () => void; renderGl: () => void; renderFrame: () => void; syncHover: () => void; refresh: () => Promise<void> }

export function useCarouselIntro(runtime: Runtime, { renderDom, renderGl, renderFrame, syncHover, refresh }: IntroApi) {
  const { sceneRef, cardsRef, canvasRef, stateRef, glRef, geometryRef, introPlayedRef, interactiveRef, fallbackRef, cardElsRef, hoversRef, revealsRef } = runtime

  const mount = useEffectEvent(() => {
    const cards = cardsRef.current
    const canvas = canvasRef.current
    const sceneEl = sceneRef.current
    if (!cards || !canvas || !sceneEl) return

    let cancelled = false
    const isCancelled = () => cancelled
    const resumed = carouselMemory.played
    let timeline: gsap.core.Timeline | null = null
    const arrival = watchArrival(sceneEl, resumed)
    const hideStill = showStill(runtime, styles.canvas)

    const showFallback = () => {
      hideStill()
      fallbackRef.current = true
      interactiveRef.current = true
      introPlayedRef.current = true
      cards.style.opacity = '1'
      cards.style.pointerEvents = 'auto'
      renderDom()
    }

    const prepare = async () => {
      const loading = Promise.all([import('./three'), decodeWithin(cardElsRef.current)])
      await document.fonts.ready
      if (!resumed) await Promise.race([sleep(PAGE_INTRO_MS), arrival.arrived])
      if (cancelled) return false
      const [three] = await loading
      if (cancelled) return false
      const geometry = geometryRef.current
      const ratio = pixelRatio()
      const textures = await rasterizeAll(cardElsRef.current, ratio, isCancelled, arrival.pause)
      if (cancelled) return false

      const scene = { three, runtime, geometry, ratio, textures, pause: arrival.pause, isCancelled, renderGl }
      const early = sceneEl.clientWidth > 0 && (await prepareScene(scene))
      if (cancelled) return false
      if (!resumed) {
        await arrival.arrived
        await sleep(Math.max(PAGE_READY_MS - performance.now(), 0))
        if (cancelled) return false
      }
      arrival.disconnect()
      if (early) fitGl(glRef.current as Gl, sceneEl)
      else await prepareScene(scene)
      return !cancelled
    }

    prepare().then(
      (ready) => {
        if (!ready) return
        const { track, offset } = carouselMemory
        if (resumed) {
          resumeScene({ runtime, renderGl, syncHover }, track ? remapOffset(track, geometryRef.current, offset) : offset)
          hideStill()
          carouselMemory.still = null
        } else timeline = playIntro({ runtime, renderGl: renderFrame, syncHover })
        void refresh()
      },
      () => !cancelled && showFallback(),
    )

    return () => {
      cancelled = true
      arrival.disconnect()
      timeline?.kill()
      gsap.killTweensOf([canvas, hoversRef.current, revealsRef.current])
      hideStill()
      if (introPlayedRef.current) {
        const track = geometryRef.current
        const offset = nearestSnap(track.snaps, stateRef.current.offset)
        Object.assign(carouselMemory, { track, offset, still: takeStill(runtime, offset, renderGl) })
      }
      if (glRef.current) releaseGl(glRef.current)
      glRef.current = null
      interactiveRef.current = false
      introPlayedRef.current = false
    }
  })

  useLayoutEffect(() => mount(), [])
}
