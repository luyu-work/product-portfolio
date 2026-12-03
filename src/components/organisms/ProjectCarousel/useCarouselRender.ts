import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { paintPieces } from './pieces'
import { layoutRibbon } from './ribbon'
import type { Geometry, Runtime } from './types'

export function useCarouselRender({ stateRef, glRef, fallbackRef, cardElsRef, hoversRef, revealsRef, bendTableRef, bendCountRef }: Runtime, geometry: Geometry) {
  const renderDom = () => {
    const { offset } = stateRef.current
    cardElsRef.current.forEach((element, card) => {
      element.style.transform = `translate3d(${geometry.starts[card] - offset}px, 0, 0)`
    })
  }

  const renderGl = () => {
    const context = glRef.current
    if (!context) return
    layoutRibbon(context, stateRef.current, geometry, { table: bendTableRef.current, count: bendCountRef.current })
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
