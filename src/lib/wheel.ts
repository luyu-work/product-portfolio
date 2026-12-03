const LINE_HEIGHT = 40

export function wheelUnit(event: WheelEvent) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return LINE_HEIGHT
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return window.innerHeight
  return 1
}
