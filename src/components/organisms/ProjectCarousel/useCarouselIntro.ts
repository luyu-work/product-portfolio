import { useEffectEvent, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { afterFrames, sleep } from '../../../lib/async'
import { decodeWithin } from '../../../lib/images'
import { carouselMemory } from '../../../lib/memory'
import { pixelRatio } from '../../../lib/tokens'
import { isTouch } from '../../../lib/touch'
import { watchArrival } from './arrival'
import { LANDING, PAGE_INTRO_MS, PAGE_READY_MS, REST_POSE } from './config'
import { nearestSnap, remapOffset } from './geometry'
import { addLanding, adoptDom, warmCards } from './handover'
import { fitGl, rasterizeAll, releaseGl } from './pieces'
import styles from './ProjectCarousel.module.css'
import { playIntro, prepareScene } from './scene'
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
      if (resumed) {
        await Promise.all([document.fonts.ready, decodeWithin(cardElsRef.current)])
        return !cancelled
      }
      const loading = Promise.all([import('./three'), decodeWithin(cardElsRef.current)])
      await document.fonts.ready
      await Promise.race([sleep(PAGE_INTRO_MS), arrival.arrived])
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
      await arrival.arrived
      if (cancelled) return false
      if (!isTouch()) warmCards(runtime, renderDom)
      await Promise.all([sleep(Math.max(PAGE_READY_MS - performance.now(), 0)), new Promise<void>((resolve) => afterFrames(2, resolve))])
      if (cancelled) return false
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
          const start = track ? remapOffset(track, geometryRef.current, offset) : offset
          Object.assign(stateRef.current, REST_POSE, { offset: start })
          adoptDom(runtime)
          renderDom()
          hideStill()
          carouselMemory.still = null
        } else {
          timeline = playIntro({ runtime, renderGl: renderFrame, syncHover }, LANDING.scale)
          addLanding(timeline, runtime, renderGl, renderDom, isTouch())
        }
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
