import { readText, readToken } from '../../../lib/tokens'

export const readSettings = () => ({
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
  controlsPinned: readToken('--viewer-controls-pinned') > 0,
  controlsBottom: readToken('--space-viewer-controls-bottom'),
})

export type Settings = ReturnType<typeof readSettings>
