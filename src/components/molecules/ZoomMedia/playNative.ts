import { combine, listen } from '../../../lib/dom'

type NativePlayback = { video: HTMLVideoElement; className: string; label: string; onLeave: () => void; onFail: () => void }

export function playNative({ video, className, label, onLeave, onFail }: NativePlayback) {
  let active = true

  const stop = () => {
    if (!active) return
    active = false
    detach()
    video.pause()
    video.remove()
    video.removeAttribute('class')
    Object.assign(video, { controls: false, playsInline: true })
  }
  const leave = () => {
    onLeave()
    video.pause()
    detach()
  }
  const fail = () => {
    if (!active) return
    stop()
    onFail()
  }
  const detach = combine(
    listen(video, { webkitendfullscreen: leave }),
    listen(document, {
      fullscreenchange: () => {
        if (!document.fullscreenElement) leave()
      },
    }),
  )

  video.setAttribute('class', className)
  video.setAttribute('aria-label', label)
  Object.assign(video, { controls: true, playsInline: false })
  document.body.append(video)

  video.requestFullscreen?.().catch(fail)
  video.play().catch(() => {})

  return stop
}
