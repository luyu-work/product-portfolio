import { carouselMemory } from '../../../lib/memory'
import { pixelRatio } from '../../../lib/tokens'
import { REST_POSE } from './config'
import { resetCards } from './runtime'
import type { Geometry, Runtime } from './types'

const stillKey = (width: number, ratio: number, { starts, height }: Geometry, text: string | null) => JSON.stringify([width, ratio, starts, height, text])

export function takeStill(runtime: Runtime, offset: number, renderGl: () => void) {
  const { glRef, stateRef, cardsRef, fallbackRef } = runtime
  const context = glRef.current
  if (!context || fallbackRef.current) return null
  resetCards(runtime)
  Object.assign(stateRef.current, REST_POSE, { offset })
  renderGl()
  const source = context.renderer.domElement
  const image = document.createElement('canvas')
  Object.assign(image, { width: source.width, height: source.height })
  image.getContext('2d')?.drawImage(source, 0, 0)
  return { image, key: stillKey(context.width, context.textureRatio, context.geometry, cardsRef.current?.textContent ?? null) }
}

export function showStill({ sceneRef, cardsRef, geometryRef }: Runtime, className: string) {
  const sceneEl = sceneRef.current
  const still = carouselMemory.still
  if (!sceneEl || still?.key !== stillKey(sceneEl.clientWidth, pixelRatio(), geometryRef.current, cardsRef.current?.textContent ?? null)) return () => {}
  still.image.className = className
  still.image.style.opacity = '1'
  sceneEl.append(still.image)
  return () => still.image.remove()
}
