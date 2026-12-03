import { useRef } from 'react'
import { newTable } from './bend'
import { REST_POSE } from './config'
import type { Gl, RibbonState, Runtime } from './types'

export function useRuntime(): Runtime {
  return {
    sceneRef: useRef<HTMLDivElement>(null),
    cardsRef: useRef<HTMLDivElement>(null),
    canvasRef: useRef<HTMLCanvasElement>(null),
    stateRef: useRef<RibbonState>({ ...REST_POSE, front: 0 }),
    glRef: useRef<Gl | null>(null),
    introPlayedRef: useRef(false),
    interactiveRef: useRef(false),
    fallbackRef: useRef(false),
    cardElsRef: useRef<HTMLElement[]>([]),
    hoversRef: useRef<number[]>([]),
    revealsRef: useRef<number[]>([]),
    hoverIndexRef: useRef(-1),
    tweenRef: useRef<gsap.core.Tween | null>(null),
    movingRef: useRef(false),
    bendTableRef: useRef(newTable()),
    bendCountRef: useRef(0),
  }
}

export function resetCards({ cardElsRef, hoversRef, revealsRef, hoverIndexRef }: Runtime) {
  hoversRef.current = cardElsRef.current.map(() => 0)
  revealsRef.current = cardElsRef.current.map(() => 0)
  hoverIndexRef.current = -1
}
