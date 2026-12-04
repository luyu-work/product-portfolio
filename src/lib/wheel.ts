const LINE_HEIGHT = 40
const NOTCH = 120
const NOTCH_SLACK = 2

const isWholeNotch = (delta: number) => Math.abs(delta) > NOTCH - NOTCH_SLACK && Math.abs(Math.abs(delta) - Math.round(Math.abs(delta) / NOTCH) * NOTCH) <= NOTCH_SLACK

export function isWheelNotch(event: WheelEvent) {
  const { wheelDeltaY = 0 } = event as WheelEvent & { wheelDeltaY?: number }
  return event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL || [wheelDeltaY, wheelDeltaY * window.devicePixelRatio].some(isWholeNotch)
}

export function wheelUnit(event: WheelEvent) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return LINE_HEIGHT
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return window.innerHeight
  return 1
}
