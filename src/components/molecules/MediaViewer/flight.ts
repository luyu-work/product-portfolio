import { afterFrames } from '../../../lib/async'
import { buildMotion, type Segment } from './motion'
import type { Surface } from './surface'
import type { ViewerElements, ViewerOptions, ViewState } from './types'

const WARM_FRAMES = 2

export function createFlight(el: ViewerElements, state: ViewState, surface: Surface, { onFlight, onReveal }: ViewerOptions) {
  const launched: Animation[] = []
  let alive = true

  const lift = (on: boolean) => [el.stage, ...surface.media].forEach((element) => (element.style.willChange = on ? 'transform' : ''))

  function swap(flying: boolean) {
    const proxy = el.proxy
    if (!proxy) return
    el.image.style.visibility = flying ? 'hidden' : ''
    if (flying) proxy.style.visibility = 'visible'
    else if (onReveal) onReveal(() => !state.closing && (proxy.style.visibility = ''))
    else proxy.style.visibility = ''
  }

  function run(segments: Segment[]) {
    const motion = buildMotion(segments, state.box)
    const timing = { duration: motion.duration, fill: 'both' as const }
    onFlight?.()
    swap(true)
    surface.media.forEach((element) => (element.style.borderRadius = '0px'))
    lift(true)
    const animations = [
      el.stage.animate(motion.stage, timing),
      ...surface.media.flatMap((element) => [element.animate(motion.image, timing), element.animate(motion.clip, timing)]),
      ...[el.overlay, ...surface.chrome].map((element) => element.animate(motion.fade, timing)),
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

  function land(animations: Animation[]) {
    animations.forEach((animation) => animation.cancel())
    lift(false)
    swap(false)
    surface.paint()
  }

  function destroy() {
    alive = false
    el.layer.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
    launched.forEach((animation) => animation.cancel())
  }

  return { run, play, land, destroy }
}
