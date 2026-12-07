import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { pixelRatio } from '../../../lib/tokens'
import { applyHover } from './card/domHover'
import { paintPieces } from './pieces'
import { layoutRibbon } from './ribbon'
import type { Runtime } from './types'

export function useCarouselRender({ stateRef, glRef, geometryRef, fallbackRef, cardElsRef, hoversRef, revealsRef, bendTableRef, bendCountRef }: Runtime) {
  const renderDom = () => {
    const { offset } = stateRef.current
    const ratio = pixelRatio()
    cardElsRef.current.forEach((element, card) => {
      element.style.transform = `translate3d(${Math.round((geometryRef.current.starts[card] - offset) * ratio) / ratio}px, 0, 0)`
      applyHover(element, hoversRef.current[card], revealsRef.current[card])
    })
  }

  const renderGl = () => {
    const context = glRef.current
    if (!context) return
    layoutRibbon(context, stateRef.current, context.geometry, { table: bendTableRef.current, count: bendCountRef.current })
    paintPieces(context, hoversRef.current, revealsRef.current)
    context.renderer.render(context.scene, context.camera)
  }

  const draw = useRef(() => {})
  useLayoutEffect(() => {
    draw.current = () => {
      if (glRef.current && !fallbackRef.current) renderGl()
      else renderDom()
    }
  })
  const queued = useRef(false)
  const flush = useRef(() => {
    gsap.ticker.remove(flush.current)
    queued.current = false
    draw.current()
  })

  const render = () => {
    if (queued.current) return
    queued.current = true
    gsap.ticker.add(flush.current)
  }

  useLayoutEffect(() => {
    const pending = flush.current
    return () => {
      gsap.ticker.remove(pending)
      queued.current = false
    }
  }, [])

  return { renderDom, renderGl, render }
}
