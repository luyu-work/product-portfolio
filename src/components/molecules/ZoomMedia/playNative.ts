import { combine, listen } from '../../../lib/dom'

type NativeVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

type NativePlayback = { video: HTMLVideoElement; className: string; label: string; onLeave: () => void; onFail: () => void }

export function playNative({ video, className, label, onLeave, onFail }: NativePlayback) {
  const native = video as NativeVideo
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
    stop()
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

  try {
    if (native.webkitEnterFullscreen && video.readyState >= HTMLMediaElement.HAVE_METADATA) native.webkitEnterFullscreen()
    else video.requestFullscreen?.().catch(fail)
    video.play().catch(() => {})
  } catch {
    fail()
  }

  return stop
}
