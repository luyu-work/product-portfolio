import { readBezier, trimBezier } from '../../../lib/bezier'
import { readText, readToken } from '../../../lib/tokens'
import { wheelUnit } from '../../../lib/wheel'
import { clampZoom, fit, readFrame, shownBox, toLayer, zoomAt, type Crop, type Point, type Zoom } from './geometry'
import { buildMotion, poseTransform, zoomTransform, type Pose, type Rect, type Segment, type Shot } from './motion'

export type ViewerElements = { layer: HTMLElement; overlay: HTMLElement; stage: HTMLElement; image: HTMLElement; close: HTMLElement; controls?: HTMLElement | null; proxy?: HTMLElement | null }
type ViewerOptions = {
  source: HTMLElement
  natural: { width: number; height: number }
  crop?: Crop
  dim: boolean
  rounded: boolean
  settling: string
  onFlight?: () => void
  onReveal?: (done: () => void) => void
  onOpened?: () => void
  onClosing?: () => Promise<void> | void
  onClosed: () => void
}
type Mode = 'idle' | 'tap' | 'swipe' | 'pan' | 'pinch' | 'ignore'
type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number }

const IDENTITY: Zoom = { s: 1, x: 0, y: 0 }
const WARM_FRAMES = 2

const snapToDevice = (value: number) => Math.round(value * devicePixelRatio) / devicePixelRatio

function afterFrames(count: number, callback: () => void) {
  if (count === 0) return callback()
  requestAnimationFrame(() => afterFrames(count - 1, callback))
}

function readSettings() {
  return {
    inset: readToken('--space-viewer-inset'),
    radius: readToken('--radius-case-image'),
    dim: readToken('--opacity-case-image'),
    duration: readToken('--duration-viewer'),
    dropDuration: readToken('--duration-viewer-drop'),
    popDuration: readToken('--duration-viewer-pop'),
    handoff: readToken('--duration-viewer-handoff'),
    popEasing: readText('--ease-viewer-pop'),
    slotScale: readToken('--scale-viewer-slot'),
    slotDrop: readToken('--viewer-slot-drop'),
    easing: readText('--ease-smooth'),
    trim: readToken('--viewer-ease-trim'),
    max: readToken('--scale-viewer-max'),
    double: readToken('--scale-viewer-double'),
    swipe: readToken('--viewer-swipe-distance'),
    velocity: readToken('--viewer-swipe-velocity'),
    velocityWindow: readToken('--viewer-velocity-window'),
    fade: readToken('--viewer-swipe-fade'),
    slop: readToken('--viewer-slop'),
    doubleTap: readToken('--viewer-double-tap'),
    doubleTapDistance: readToken('--viewer-double-tap-distance'),
    wheel: readToken('--viewer-wheel-zoom'),
    controlsHeight: readToken('--size-viewer-controls'),
    controlsGap: readToken('--space-viewer-controls'),
    controlsSide: readToken('--space-viewer-controls-side'),
    controlsMax: readToken('--size-viewer-controls-max'),
  }
}

export function createViewer(el: ViewerElements, { source, natural, crop, dim, rounded, settling, onFlight, onReveal, onOpened, onClosing, onClosed }: ViewerOptions) {
  const settings = readSettings()
  const brightness = dim ? settings.dim : 1
  const curve = trimBezier(readBezier(settings.easing), settings.trim)
  const popCurve = readBezier(settings.popEasing)
  const sourceRadius = parseFloat(getComputedStyle(source).borderTopLeftRadius) || 0
  const radius = rounded ? settings.radius : sourceRadius

  let frame = readFrame()
  let box = fit(natural, frame, settings.inset, crop)
  let zoom = IDENTITY
  let drag = 0
  let closing = false
  let alive = true
  let settleTimer = 0
  const launched: Animation[] = []

  const pointers = new Map<number, Point>()
  let mode: Mode = 'idle'
  let tainted = false
  let start = { point: { x: 0, y: 0 }, zoom: IDENTITY, distance: 1, mid: { x: 0, y: 0 } }
  let samples: { time: number; y: number }[] = []
  let lastTap = { time: 0, point: { x: 0, y: 0 } }
  let downTarget: EventTarget | null = null

  const local = (point: Point): Point => ({ x: point.x - box.left, y: point.y - box.top })
  const pointOf = (event: { clientX: number; clientY: number }) => toLayer(frame, event.clientX, event.clientY)
  const limit = (s: number) => Math.min(Math.max(s, 1), settings.max)
  const fadeOf = () => String(1 - Math.min(Math.abs(drag) / settings.fade, 1))
  const chrome = [el.close, ...(el.controls ? [el.controls] : [])]
  const media = [el.image, ...(el.proxy ? [el.proxy] : [])]

  function placeControls() {
    if (!el.controls) return
    const { controlsHeight: height, controlsGap: gap, controlsSide: side, controlsMax: max } = settings
    const shown = shownBox(box, crop)
    const bottom = shown.top + shown.height
    const space = frame.height - bottom
    const below = space > height
    const width = Math.min(max, frame.width - side * 2)
    Object.assign(el.controls.style, {
      left: `${shown.left + (shown.width - width) / 2}px`,
      top: `${below ? bottom + (space - height) / 2 : bottom - height - gap}px`,
      width: `${width}px`,
    })
  }

  function layout() {
    frame = readFrame()
    box = fit(natural, frame, settings.inset, crop)
    Object.assign(el.layer.style, {
      width: `${frame.width}px`,
      height: `${frame.height}px`,
      transform: `translate(${frame.x}px, ${frame.y}px) scale(${1 / frame.scale})`,
    })
    media.forEach((element) => (element.style.filter = `brightness(${brightness})`))
    Object.assign(el.stage.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` })
    placeControls()
  }

  function paint() {
    media.forEach((element) => {
      element.style.transform = zoomTransform(zoom)
      element.style.borderRadius = `${radius / zoom.s}px`
    })
    el.stage.style.transform = poseTransform({ x: 0, y: drag, k: 1 })
    const fade = fadeOf()
    el.overlay.style.opacity = fade
    chrome.forEach((element) => (element.style.opacity = fade))
  }

  function settle(change: () => void) {
    el.layer.classList.add(settling)
    change()
    paint()
    clearTimeout(settleTimer)
    settleTimer = window.setTimeout(() => el.layer.classList.remove(settling), settings.duration)
  }

  function sourcePose(): Pose {
    const rect = source.getBoundingClientRect()
    const left = snapToDevice(rect.left)
    const top = snapToDevice(rect.top)
    const width = snapToDevice(rect.right) - left
    const height = snapToDevice(rect.bottom) - top
    const point = toLayer(frame, left, top)
    return { x: point.x - box.left, y: point.y - box.top, k: (width * frame.scale) / box.width, ky: (height * frame.scale) / box.height }
  }

  function sourceSlot(): Rect | undefined {
    const rect = source.getBoundingClientRect()
    let bounds: Rect | undefined
    for (let node = source.parentElement; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
      const next = node.getBoundingClientRect()
      bounds = bounds
        ? { left: Math.max(bounds.left, next.left), top: Math.max(bounds.top, next.top), right: Math.min(bounds.right, next.right), bottom: Math.min(bounds.bottom, next.bottom) }
        : { left: next.left, top: next.top, right: next.right, bottom: next.bottom }
    }
    if (!bounds) return undefined
    const clipped = bounds.left > rect.left || bounds.top > rect.top || bounds.right < rect.right || bounds.bottom < rect.bottom
    if (!clipped) return undefined
    const start = toLayer(frame, bounds.left, bounds.top)
    const end = toLayer(frame, bounds.right, bounds.bottom)
    return { left: start.x, top: start.y, right: end.x, bottom: end.y }
  }

  const sourceShot = (): Shot => ({ pose: sourcePose(), zoom: IDENTITY, corner: sourceRadius * frame.scale, fade: 0 })
  const viewShot = (): Shot => ({ pose: { x: 0, y: drag, k: 1 }, zoom, corner: radius, fade: Number(fadeOf()) })

  function centerShot(slot: Rect): Shot {
    const width = slot.right - slot.left
    const height = slot.bottom - slot.top
    const k = Math.min(width / box.width, height / box.height) * settings.slotScale
    const pose = { x: slot.left + (width - box.width * k) / 2 - box.left, y: slot.top + (height - box.height * k) / 2 - box.top, k }
    return { pose, zoom: IDENTITY, corner: radius * frame.scale, fade: 0 }
  }

  function path(opening: boolean): Segment[] {
    const slot = sourceSlot()
    const page = sourceShot()
    const view = viewShot()
    const main = { duration: settings.duration, curve }
    if (!slot) return [opening ? { ...main, from: page, to: view } : { ...main, from: view, to: page }]
    const center = centerShot(slot)
    const dropped = { ...page, pose: { ...page.pose, y: page.pose.y + settings.slotDrop * frame.scale } }
    const drop = { duration: settings.dropDuration, curve, slot }
    const pop = { duration: settings.popDuration, slot }
    if (opening) return [{ ...drop, from: page, to: center }, { ...main, from: center, to: view }]
    return [{ ...main, from: view, to: center }, { ...drop, from: center, to: dropped }, { ...pop, curve: popCurve, from: dropped, to: page }]
  }
  function lift(on: boolean) {
    const value = on ? 'transform' : ''
    el.stage.style.willChange = value
    media.forEach((element) => (element.style.willChange = value))
  }

  function swap(flying: boolean) {
    const proxy = el.proxy
    if (!proxy) return
    el.image.style.visibility = flying ? 'hidden' : ''
    if (flying) proxy.style.visibility = 'visible'
    else if (onReveal) onReveal(() => !closing && (proxy.style.visibility = ''))
    else proxy.style.visibility = ''
  }

  function flight(segments: Segment[]) {
    const motion = buildMotion(segments, box)
    const timing = { duration: motion.duration, fill: 'both' as const }
    onFlight?.()
    swap(true)
    media.forEach((element) => (element.style.borderRadius = '0px'))
    lift(true)
    const animations = [
      el.stage.animate(motion.stage, timing),
      ...media.flatMap((element) => [element.animate(motion.image, timing), element.animate(motion.clip, timing)]),
      el.overlay.animate(motion.fade, timing),
      ...chrome.map((element) => element.animate(motion.fade, timing)),
    ]
    launched.push(...animations)
    return animations
  }

  function play(animations: Animation[], warm = false) {
    if (warm) {
      animations.forEach((animation) => animation.pause())
      afterFrames(WARM_FRAMES, () => alive && animations.forEach((animation) => animation.play()))
    }
    return Promise.all(animations.map((animation) => animation.finished)).then(() => animations)
  }

  function open() {
    layout()
    paint()
    source.style.visibility = 'hidden'
    play(flight(path(true)), true)
      .then((animations) => {
        if (closing) return
        animations.forEach((animation) => animation.cancel())
        lift(false)
        swap(false)
        paint()
        onOpened?.()
      })
      .catch(() => {})
  }

  function close() {
    if (closing) return
    closing = true
    const revealed = onClosing?.()
    source.style.visibility = 'hidden'
    el.layer.classList.remove(settling)
    el.layer.style.pointerEvents = 'none'
    play(flight(path(false)))
      .then(() => revealed)
      .then(() => {
        source.style.visibility = ''
        if (el.image instanceof HTMLImageElement) return
        return el.layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: settings.handoff, fill: 'forwards' }).finished
      })
      .then(() => {
        el.layer.style.visibility = 'hidden'
        onClosed()
      })
      .catch(() => {})
  }
  function applyZoom(next: Zoom) {
    zoom = clampZoom(next, box, frame, settings.max)
    paint()
  }

  function begin() {
    const list = [...pointers.values()]
    if (list.length >= 2) {
      if (drag) settle(() => (drag = 0))
      const [a, b] = list
      mode = 'pinch'
      start = { ...start, zoom, distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, mid: local({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }) }
      return
    }
    if (list.length === 1) {
      start = { ...start, point: list[0], zoom }
      mode = tainted ? (zoom.s > 1 ? 'pan' : 'ignore') : 'tap'
      samples = [{ time: performance.now(), y: 0 }]
    }
  }

  function tap(point: Point, target: EventTarget | null) {
    if (!el.image.contains(target as Node)) return close()
    const now = performance.now()
    const near = Math.hypot(point.x - lastTap.point.x, point.y - lastTap.point.y) < settings.doubleTapDistance
    if (now - lastTap.time < settings.doubleTap && near) {
      lastTap = { time: 0, point }
      settle(() => (zoom = zoom.s > 1 ? IDENTITY : clampZoom(zoomAt(zoom, local(point), settings.double), box, frame, settings.max)))
      return
    }
    lastTap = { time: now, point }
  }

  function release() {
    const now = performance.now()
    const recent = samples.filter((sample) => now - sample.time < settings.velocityWindow)
    const first = recent[0] ?? samples[samples.length - 1]
    const velocity = first ? (drag - first.y) / Math.max(now - first.time, 1) : 0
    if (Math.abs(drag) > settings.swipe || Math.abs(velocity) > settings.velocity) close()
    else settle(() => (drag = 0))
  }

  function onPointerDown(event: PointerEvent) {
    const target = event.target as Element
    if (closing || target.closest('button') || el.controls?.contains(target)) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    try {
      el.layer.setPointerCapture(event.pointerId)
    } catch {}
    pointers.set(event.pointerId, pointOf(event))
    if (pointers.size > 1) tainted = true
    else downTarget = event.target
    begin()
  }

  function onPointerMove(event: PointerEvent) {
    if (!pointers.has(event.pointerId)) return
    const point = pointOf(event)
    pointers.set(event.pointerId, point)
    const dx = point.x - start.point.x
    const dy = point.y - start.point.y

    if (mode === 'tap' && Math.hypot(dx, dy) > settings.slop) {
      if (zoom.s > 1) mode = 'pan'
      else mode = Math.abs(dy) > Math.abs(dx) ? 'swipe' : 'ignore'
    }
    if (mode === 'swipe') {
      drag = dy
      samples.push({ time: performance.now(), y: dy })
      paint()
    } else if (mode === 'pan') {
      applyZoom({ ...start.zoom, x: start.zoom.x + dx, y: start.zoom.y + dy })
    } else if (mode === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()]
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      const mid = local({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
      const s = limit((start.zoom.s * distance) / start.distance)
      const ratio = s / start.zoom.s
      applyZoom({ s, x: mid.x - (start.mid.x - start.zoom.x) * ratio, y: mid.y - (start.mid.y - start.zoom.y) * ratio })
    }
  }

  function onPointerUp(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return
    if (pointers.size === 0) {
      if (mode === 'swipe') release()
      else if (mode === 'tap' && event.type === 'pointerup') tap(pointOf(event), downTarget)
      mode = 'idle'
      tainted = false
      return
    }
    begin()
  }

  function onWheel(event: WheelEvent) {
    event.preventDefault()
    if (closing || pointers.size) return
    const unit = wheelUnit(event)
    if (event.ctrlKey) {
      const s = limit(zoom.s * Math.exp(-event.deltaY * unit * settings.wheel))
      applyZoom(zoomAt(zoom, local(pointOf(event)), s))
    } else if (zoom.s > 1) {
      applyZoom({ ...zoom, x: zoom.x - event.deltaX * unit, y: zoom.y - event.deltaY * unit })
    }
  }

  let gestureStart = 1
  function onGestureStart(event: Event) {
    event.preventDefault()
    gestureStart = zoom.s
  }
  function onGestureChange(event: Event) {
    event.preventDefault()
    if (closing || pointers.size) return
    const gesture = event as GestureEvent
    applyZoom(zoomAt(zoom, local(pointOf(gesture)), limit(gestureStart * gesture.scale)))
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') close()
    if (event.key === 'Tab') {
      event.preventDefault()
      const focusable = [...el.layer.querySelectorAll<HTMLElement>('button, input')]
      const index = focusable.indexOf(document.activeElement as HTMLElement)
      const step = event.shiftKey ? -1 : 1
      focusable[(index + step + focusable.length) % focusable.length]?.focus()
    }
  }

  function onResize() {
    if (closing) return
    layout()
    zoom = IDENTITY
    drag = 0
    paint()
  }

  const view = window.visualViewport
  const listeners: [EventTarget, string, EventListener, AddEventListenerOptions?][] = [
    [el.layer, 'pointerdown', onPointerDown as EventListener],
    [el.layer, 'pointermove', onPointerMove as EventListener],
    [el.layer, 'pointerup', onPointerUp as EventListener],
    [el.layer, 'pointercancel', onPointerUp as EventListener],
    [el.layer, 'wheel', onWheel as EventListener, { passive: false }],
    [el.layer, 'gesturestart', onGestureStart],
    [el.layer, 'gesturechange', onGestureChange],
    [window, 'keydown', onKeyDown as EventListener],
    [window, 'resize', onResize],
    ...(view ? ([[view, 'resize', onResize]] as [EventTarget, string, EventListener][]) : []),
  ]
  listeners.forEach(([target, type, listener, options]) => target.addEventListener(type, listener, options))

  open()

  return {
    close,
    destroy() {
      alive = false
      clearTimeout(settleTimer)
      listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener))
      el.layer.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
      launched.forEach((animation) => animation.cancel())
      source.style.visibility = ''
    },
  }
}

export type Viewer = ReturnType<typeof createViewer>
