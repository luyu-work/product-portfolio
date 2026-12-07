import { useEffectEvent, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { REVEAL_FADE } from './config'
import { fitGl } from './pieces'
import type { Runtime } from './types'

export function useCarouselReveal({ sceneRef, cardsRef, canvasRef, glRef, introPlayedRef, fallbackRef, tweenRef }: Runtime, active: boolean, renderGl: () => void, refresh: () => Promise<void>) {
  const reveal = useEffectEvent(() => {
    const canvas = canvasRef.current
    const sceneEl = sceneRef.current
    const context = glRef.current
    if (!active || !introPlayedRef.current || !canvas || !sceneEl) return
    if (fallbackRef.current) {
      const shown = gsap.fromTo(cardsRef.current, { opacity: 0 }, { opacity: 1, duration: REVEAL_FADE, ease: 'none' })
      return () => {
        shown.progress(1).kill()
      }
    }
    if (!context) return
    tweenRef.current?.kill()
    gsap.set(canvas, { opacity: 0 })
    let stale = false
    let fade: gsap.core.Tween | undefined
    void refresh().then(() => {
      if (stale) return
      fitGl(context, sceneEl)
      renderGl()
      fade = gsap.to(canvas, { opacity: 1, duration: REVEAL_FADE, ease: 'none' })
    })
    return () => {
      stale = true
      fade?.kill()
    }
  })

  useLayoutEffect(() => reveal(), [active])
}
