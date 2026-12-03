import { readToken } from '../../../lib/tokens'
import type { Size } from './geometry'
import type { ViewerHooks } from './types'

type Session = {
  video: HTMLVideoElement
  natural: Size
  cover?: HTMLImageElement
  proxy: HTMLCanvasElement | null
  onReady: () => void
  onLeave: () => void
}

export function createVideoSession({ video, natural, cover, proxy, onReady, onLeave }: Session) {
  let alive = true
  let autoplay = 0

  const hooks: ViewerHooks = {
    onFlight() {
      const context = proxy?.getContext('2d')
      const frame = video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ? video : cover
      if (!proxy || !context || !frame) return
      proxy.width = natural.width
      proxy.height = natural.height
      context.drawImage(frame, 0, 0, proxy.width, proxy.height)
    },
    onReveal(done) {
      if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(() => done())
      else window.setTimeout(done, readToken('--duration-viewer'))
    },
    onOpened() {
      if (!alive) return
      onReady()
      autoplay = window.setTimeout(() => video.play().catch(() => {}), readToken('--delay-viewer-autoplay'))
    },
    onClosing() {
      clearTimeout(autoplay)
      video.pause()
      onLeave()
    },
  }

  return {
    hooks,
    dispose() {
      alive = false
      clearTimeout(autoplay)
    },
  }
}
