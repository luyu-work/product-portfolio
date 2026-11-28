import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { pixelRatio } from '../../../lib/tokens'
import { decodeImages } from './rasterize'
import { FRAME_MS, IDLE_TIMEOUT_MS, PAGE_INTRO_MS, PAGE_READY_MS, REVEAL_FADE, VISIBLE } from './config'
import { disposePieces, fitGl, rasterizeAll, rebuildPieces } from './pieces'
import { carouselMemory } from '../../../lib/carouselMemory'
import { playIntro, prepareScene, resumeScene } from './scene'
import type { Geometry, Gl, Runtime } from './types'

type IntroApi = { renderDom: () => void; renderGl: () => void; syncHover: () => void }

export function useCarouselIntro(runtime: Runtime, geometry: Geometry, active: boolean, { renderDom, renderGl, syncHover }: IntroApi) {
  const { sceneRef, cardsRef, canvasRef, gl, introPlayed, interactive, fallback, cardEls, hovers, reveals, hoverIndex, tween } = runtime

  useLayoutEffect(() => {
    const cards = cardsRef.current
    const canvas = canvasRef.current
    const sceneEl = sceneRef.current
    if (!cards || !canvas || !sceneEl) return

    let cancelled = false
    const resumed = carouselMemory.played
    let timeline: gsap.core.Timeline | null = null
    let observer: IntersectionObserver | null = null
    let resizeFrame = 0
    let rebuilding = false

    const showFallback = () => {
      fallback.current = true
      interactive.current = true
      introPlayed.current = true
      cards.style.opacity = '1'
      cards.style.pointerEvents = 'auto'
      renderDom()
    }

    const refit = async () => {
      const context = gl.current
      if (!context || sceneEl.clientWidth === 0 || rebuilding) return
      const ratio = pixelRatio()
      if (ratio !== context.ratio) {
        rebuilding = true
        const done = await rebuildPieces(context, cardEls.current, ratio, geometry, () => cancelled)
        rebuilding = false
        if (!done) return
        hoverIndex.current = -1
        hovers.current = cardEls.current.map(() => 0)
        reveals.current = cardEls.current.map(() => 0)
      }
      fitGl(context, sceneEl)
      renderGl()
    }

    const onResize = () => {
      window.cancelAnimationFrame(resizeFrame)
      resizeFrame = window.requestAnimationFrame(() => void refit())
    }
    window.addEventListener('resize', onResize)

    const run = async () => {
      let urgent = resumed
      const arrived = new Promise<void>((resolve) => {
        observer = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return
          urgent = true
          resolve()
        }, { threshold: VISIBLE })
        observer.observe(sceneEl)
      })
      const pause = () =>
        new Promise<void>((resolve) => {
          if (urgent) resolve()
          else if (window.requestIdleCallback) window.requestIdleCallback(() => resolve(), { timeout: IDLE_TIMEOUT_MS })
          else window.setTimeout(resolve, FRAME_MS)
        })

      const loading = Promise.all([import('./three'), decodeImages(cardEls.current)])
      await document.fonts.ready
      if (!resumed) await Promise.race([new Promise((resolve) => window.setTimeout(resolve, PAGE_INTRO_MS)), arrived])
      if (cancelled) return
      const [[three]] = await Promise.all([loading])
      if (cancelled) return
      const textures = await rasterizeAll(cardEls.current, pixelRatio(), () => cancelled, pause)
      if (cancelled) return

      const scene = { three, runtime, geometry, textures, pause, isCancelled: () => cancelled, renderGl }
      let prepared = false
      try {
        if (sceneEl.clientWidth > 0) {
          prepared = await prepareScene(scene)
          if (cancelled) return
        }
      } catch {
        showFallback()
        return
      }

      if (!resumed) {
        await arrived
        observer?.disconnect()
        const left = PAGE_READY_MS - performance.now()
        if (left > 0) await new Promise((resolve) => window.setTimeout(resolve, left))
        if (cancelled) return
      }
      observer?.disconnect()

      try {
        if (!prepared) await prepareScene(scene)
        else fitGl(gl.current as Gl, sceneEl)
        if (cancelled) return
      } catch {
        showFallback()
        return
      }

      const api = { runtime, renderGl, syncHover }
      if (resumed) resumeScene(api, carouselMemory.offset)
      else timeline = playIntro(api)
    }
    void run()

    return () => {
      cancelled = true
      if (introPlayed.current) {
        const { snaps } = geometry
        const offset = runtime.state.current.offset
        carouselMemory.offset = snaps.reduce((best, snap) => (Math.abs(snap - offset) < Math.abs(best - offset) ? snap : best), snaps[0] ?? 0)
      }
      observer?.disconnect()
      timeline?.kill()
      window.cancelAnimationFrame(resizeFrame)
      window.removeEventListener('resize', onResize)
      gsap.killTweensOf([canvas, hovers.current, reveals.current])
      if (gl.current) {
        disposePieces(gl.current)
        gl.current.renderer.dispose()
        gl.current = null
      }
      interactive.current = false
      introPlayed.current = false
    }
  }, [])

  const firstGeometry = useRef(geometry)
  useLayoutEffect(() => {
    const context = gl.current
    if (firstGeometry.current === geometry) return
    firstGeometry.current = geometry
    if (!context || fallback.current) return
    let stale = false
    void (async () => {
      const ratio = pixelRatio()
      if (!(await rebuildPieces(context, cardEls.current, ratio, geometry, () => stale))) return
      hoverIndex.current = -1
      hovers.current = cardEls.current.map(() => 0)
      reveals.current = cardEls.current.map(() => 0)
      renderGl()
    })()
    return () => {
      stale = true
    }
  }, [geometry])

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const sceneEl = sceneRef.current
    const context = gl.current
    if (!active || !introPlayed.current || !canvas || !sceneEl || !context || fallback.current) return
    tween.current?.kill()
    fitGl(context, sceneEl)
    renderGl()
    const fade = gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: REVEAL_FADE, ease: 'none' })
    return () => {
      fade.kill()
    }
  }, [active])
}
