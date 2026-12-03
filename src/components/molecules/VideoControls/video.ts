export const togglePlayback = (video: HTMLVideoElement) => (video.paused ? video.play().catch(() => {}) : video.pause())

export const paintProgress = (input: HTMLInputElement | null, time: number, duration: number) =>
  input?.style.setProperty('--progress', `${(time / (duration || 1)) * 100}%`)

export const seekVideo = (video: HTMLVideoElement, time: number) => {
  video.currentTime = time
}
