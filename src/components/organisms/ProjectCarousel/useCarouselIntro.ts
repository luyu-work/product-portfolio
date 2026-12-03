import { useEffectEvent, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { sleep } from '../../../lib/async'
import { decodeWithin } from '../../../lib/images'
import { carouselMemory } from '../../../lib/memory'
import { pixelRatio } from '../../../lib/tokens'
import { watchArrival } from './arrival'
import { PAGE_INTRO_MS, PAGE_READY_MS } from './config'
import { nearestSnap } from './geometry'
import { fitGl, rasterizeAll, releaseGl } from './pieces'
import { playIntro, prepareScene, resumeScene } from './scene'
import type { Geometry, Gl, Runtime } from './types'

type IntroApi = { renderDom: () => void; renderGl: () => void; renderFrame: () => void; syncHover: () => void }

export function useCarouselIntro(runtime: Runtime, geometry: Geometry, { renderDom, renderGl, renderFrame, syncHover }: IntroApi) {
  const { sceneRef, cardsRef, canvasRef, stateRef, glRef, introPlayedRef, interactiveRef, fallbackRef, cardElsRef, hoversRef, revealsRef } = runtime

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

    const showFallback = () => {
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
      const textures = await rasterizeAll(cardElsRef.current, pixelRatio(), isCancelled, arrival.pause)
      if (cancelled) return false

      const scene = { three, runtime, geometry, textures, pause: arrival.pause, isCancelled, renderGl }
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
        if (resumed) resumeScene({ runtime, renderGl, syncHover }, carouselMemory.offset)
        else timeline = playIntro({ runtime, renderGl: renderFrame, syncHover })
      },
      () => !cancelled && showFallback(),
    )

    return () => {
      cancelled = true
      if (introPlayedRef.current) carouselMemory.offset = nearestSnap(geometry.snaps, stateRef.current.offset)
      arrival.disconnect()
      timeline?.kill()
      gsap.killTweensOf([canvas, hoversRef.current, revealsRef.current])
      if (glRef.current) releaseGl(glRef.current)
      glRef.current = null
      interactiveRef.current = false
      introPlayedRef.current = false
    }
  })

  useLayoutEffect(() => mount(), [])
}
