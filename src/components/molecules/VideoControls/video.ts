export const togglePlayback = (video: HTMLVideoElement) => (video.paused ? video.play().catch(() => {}) : video.pause())

export const paintProgress = (bar: HTMLElement | null, time: number, duration: number) => bar?.style.setProperty('--progress', String(time / (duration || 1)))

export const writeValue = (input: HTMLInputElement | null, value: number) => {
  if (input) input.value = String(value)
}

export const seekVideo = (video: HTMLVideoElement, time: number) => {
  video.currentTime = time
}
