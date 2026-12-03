(() => {
  const probe = { frames: [], tasks: [], shift: 0, lcp: 0, fcp: 0, blank: 0, recording: false }
  window.__probe = probe

  const observe = (type, handle) => {
    try {
      new PerformanceObserver((list) => list.getEntries().forEach(handle)).observe({ type, buffered: true })
    } catch {}
  }
  observe('longtask', (entry) => probe.tasks.push(entry.duration))
  observe('layout-shift', (entry) => (probe.shift += entry.value))
  observe('largest-contentful-paint', (entry) => (probe.lcp = entry.startTime))
  observe('paint', (entry) => entry.name === 'first-contentful-paint' && (probe.fcp = entry.startTime))

  const waiting = () =>
    [...document.querySelectorAll('main img')].some((image) => {
      const box = image.getBoundingClientRect()
      return box.bottom > 0 && box.top < innerHeight && box.width > 0 && !(image.complete && image.naturalWidth)
    })

  let last = 0
  const tick = (time) => {
    if (probe.recording && last) {
      probe.frames.push(time - last)
      if (waiting()) probe.blank += time - last
    }
    last = time
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)

  probe.start = () => Object.assign(probe, { frames: [], tasks: [], shift: 0, blank: 0, recording: true })
  probe.stop = () => {
    probe.recording = false
    const sorted = [...probe.frames].sort((a, b) => a - b)
    const round = (value) => Math.round(value)
    return {
      frames: sorted.length,
      p95: round(sorted[Math.floor(sorted.length * 0.95)] ?? 0),
      worst: round(sorted.at(-1) ?? 0),
      dropped: sorted.filter((frame) => frame > 25).length,
      freezes: sorted.filter((frame) => frame > 50).length,
      blocking: round(probe.tasks.reduce((sum, task) => sum + Math.max(task - 50, 0), 0)),
      shift: Math.round(probe.shift * 1000) / 1000,
      blank: round(probe.blank),
    }
  }
})()
